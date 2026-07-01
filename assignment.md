# Assignment

## 1. Frame

- What would you make to serve this need, and how is it designed? What's most worth surfacing, and what would you leave out?
  - So, I would like to have a read application that can view aggregated data on cohort and group level, and can also see detailed information per user.
  - I am designing this to be monorepo, with one frontend application (app/web) and one backend application (app/api). They are sharing types among themselves (package @medley-test/api) which is created in api service and used by frontend application
  - Data is clean, the metrics are not clear, so I will take some liberty in creating them, and presenting them in the frontend application. All data is real, imported from attached Excel file
  - I would leave out any auth part, CRUD operations for this (only seed data is used), scaling, testing I will do very basic (unit tests for both apps), caching, cloud deployment, real time updates, direct messaging with coaches, etc.
- What does this achieve for a Cohort Manager - and what could it achieve with more investment?
  - It achieves a good insight into how participants are performing for specific cohort. Even though attached Excel file only had data for one cohort, this solution supports multiple cohorts, where they are listed. You can click on a cohort to see breakdown per cohort (attendance, risks, midpoint and endpoint results), compare different groups, and have more insights into each group and participant
- 3–5 questions you'd ask the product owner.
  - What metric do you think will give the best insights into cohort health?
  - Who is the target audience of this application? (Meaning - will it support only one view, or will there need to be different views for cohort managers, coaches, etc., and also will give more insihgts into what is important)
  - How should excused absences affect health? Should they reduce the attendance score, or should they be shown as context without penalizing the participant or group?
  - Do you see a benefit where this application can be used more than just as health check, but can also be used by cohort mangers/coaches to add new details and edit/delete old ones?
  - For peer-led cohorts, what signals should replace coach feedback? Should rotating session leader participation, facilitation quality, or peer engagement become part of the health model?
- One place where requirements or needs are in tension, and how you'd resolve it.
  - Cohort managers have a need for simple and actionable dashboard, where they can easily identify risks and problems for participants/groups/coaches
  - Different cohort managers will have different metrics to follow or will have different thresholds for identifying the issues. For instance, two different cohorts will have two different programs, with different specifications, and there is no general rule for what metrics are and how to set them up.
  - Even though I would not implement it, there would be an option for cohort managers to choose metrics and thresholds that fit the specific program, elimenating false negative results

## 2. Build

- Data model
  - Data model has been designed according to supported data and the needs of application
  - Full details can be found in file docs/DB_ENTITIES.md

- Queries
  - Queries have been adjusted for specific api endpoints, and all queries are placed in *.repository.ts files:
    - Cohort health
      - Listing all cohorts - gets all cohort rows, and joins them with group and participant tables
      - Get cohort - gets target cohort with joined group and participant tables
      - Get participants - gets all participants for specific cohort, joined with sessions, attendance records and participant surveys
      - Get groups - similar to get participants
      - Get survey signals - gets all cohorts with calculated metrics for their surveys
    - Group health
      - Get group info - gets basic group data, joined with coaches and cohort tables
      - Get group sessions - gets all sessions for specific group, joined with attendance table
      - Get group participants - gets all participant for specific group, joined with sessions, attendance and suervey tables
      - Get group attendance records - gets all attendance records for specific group, joined for sessions of them
      - Get group coach survey - gets coach surveys for specific group
    - Participants
      - List participants - gets all participants, joined with practically all other tables to get full info for each one

- API
  - API is Node.JS/Express/TypeScript application
  - It has no auth implemented, helm is also not implemented
  - API is documented in docs/API.md file
  - It has 3 different endpoints:
    - /api/cohorts - for listing all cohorts with basic information for each
    - /api/cohorts/:cohortId/groups - for getting group detail information
    - /api/participants - for listing all participants 

- Frontend
  - Devloped with React, using Vite and TypeScript
  - It has 5 different pages:
    - Cohorts page - that lists all cohorts
    - Cohort health page - that lists health indicators for specific cohort
    - Group helath details page - that breaks down information per specific group
    - Participants by department page - that groups information for all participants of same departement
    - Participants by location page - that groups information for all participants of same location

- Reflect
  - I would change the approach if in practice it's shown that cohort managers are not relying on metrics, but are taking into consideration coach notes, client-specific expectations, or something else that was observed from practice
  - With more time I would:
    - Add auth module
    - Add helm support
    - Add more insights into data - not everything is used
    - Add configurable cohort health management
    - Add basic messaging system between cohort managers and coaches
    - Add CRUD operations to application, so it's not only used to check the health, but to fully manage attendance and survey data
    - Add proper unit, integration and E2E tests, and set up testing environment
    - Add deployment pipeline
    - Add caching of results
    - Add export feature for downloading reports as PDF, Excel or CSV files
  - What I would like to clarify more with product manager
    - Understand different non-happy path situations: participants being absent, getting fired, etc. How does that effect metrics?
    - Understand what actions is expected from cohort managers after issues have been observed. This will make more clear how they are going to use this application, and focus on implementing features that would support this
    - Understand how peer-lead cohorts can be evaluated. There is no more uniform way of understanding the progress of it, and participants should be guided into providing best possible insight (maybe through some questionare after the program)
  - AI tooling was used to structure my thoughts, set up the code and as a code assitant

- Open decisions and assumptitons
  - Attendance rate definition
    - For this exercise, I define attendance rate as a weighted participation score over eligible, completed sessions. The weighting is:
      - Attended = 1.0
      - Partially Attended = 0.5
      - Absent, excused = 0.0
      - Absent, unexcused = 0.0
      - Cancelled session = excluded from denominator
      - Session before participant joined = excluded from denominator
      - Session after participant left or became inactive = excluded from denominator
    - I would track excused and unexcused absences separately even though both count as 0.0 in the attendance rate. This keeps the attendance metric simple while preserving the important distinction between “missed but explained” and “missed without explanation.”
  - Participants leaving handling
    - Participants should only be measured against sessions for which they were expected to participate. If a participant joined late, sessions before their joined date should not count against them. If a participant left the company or became inactive, sessions after their left_at or inactive date should not count against them. However, I would still keep those participants visible historically. Removing them completely could hide useful context, especially if several participants left the same group or company during the program.
  - Coach feedback attribution
    - Coach feedback should be attributed to the group the coach was evaluating, not only to the coach. A coach can facilitate more than one group, so coach feedback needs a group_id as well as a coach_id. Otherwise, feedback from one group could incorrectly influence the health of another group facilitated by the same coach. For cohort-level summaries, coach feedback can be aggregated across groups, but the group-level attribution should remain intact.
  - Peer-lead cohorts
    - In a coach-led cohort, coach feedback is an important signal because the coach observes group dynamics directly. In a peer-led cohort, there is no coach in the room, so health would need to rely more on participant signals and peer-facilitation signals. If possible, strict questionares would be given to them that would be close to those that are coach lead
  - At-risk rules
    - For this exercise, I use transparent default rules.
      - A participant is high risk if:
        - attendanceRate < 60%
        - OR unexcusedAbsences >= 2
        - OR endpointAverageScore <= 2.5
      - A participant is medium risk if:
        - attendanceRate < 75%
        - OR unexcusedAbsences = 1
        - OR endpointAverageScore declined by at least 1 point from midpoint
      - Otherwise, the participant is low risk.
      - A group is high risk if:
        - attendanceRate < 70%
        - OR atRiskParticipantCount / participantCount >= 35%
        - OR endpointAverageScore <= 2.5
       - A group is medium risk if:
        - attendanceRate < 80%
        - OR atRiskParticipantCount / participantCount >= 20%
        - OR endpointAverageScore declined by at least 0.75 from midpoint
  - Health indicators unification
    - For this exercise, I would bake in simple default health rules because the snapshot needs to be immediately useful. However, I would avoid hardcoding the concept too deeply into the data model or UI. The prompt makes it clear that a Cohort Manager’s sense of “healthy” can vary by cohort and evolve over time, or can be different from program to program.