# Crowdsourced Bug Reporting & Verification Platform

## Project Overview

A full-stack web application built with **Next.js** that enables beta
testers to submit structured software bug reports, automatically collect
technical evidence, and allows developers and administrators to review,
verify, assign, and track reported bugs.

The initial release focuses on testing **web applications**. A small
JavaScript SDK or integration in the application under test is required
to collect application-side errors and submit evidence to this platform.

## 1. Software Requirements Specification (SRS)

### 1.1 Purpose

Provide a centralized platform for crowdsourced software testing and bug
management. The platform connects testers who discover defects with
developers who investigate and resolve them.

### 1.2 User Roles

  -----------------------------------------------------------------------
  Role                                Responsibilities
  ----------------------------------- -----------------------------------
  Administrator                       Manages users, projects, project
                                      membership, and bug assignments.

  Beta Tester                         Joins testing projects, submits bug
                                      reports, and tracks their reports.

  Developer                           Reviews assigned reports,
                                      investigates defects, updates
                                      statuses, and records fixes.
  -----------------------------------------------------------------------

### 1.3 Functional Requirements

#### A. Authentication and User Management

-   **FR-01:** The system shall allow users to register and log in.
-   **FR-02:** The system shall allow users to log out and manage their
    profiles.
-   **FR-03:** The system shall enforce role-based access for
    administrators, beta testers, and developers.
-   **FR-04:** Administrators shall be able to view, update, activate,
    and deactivate user accounts.

#### B. Project Management

-   **FR-05:** Administrators shall be able to create, view, update, and
    archive testing projects.
-   **FR-06:** Administrators shall be able to invite or add testers and
    developers to projects.
-   **FR-07:** Users shall be able to view projects to which they have
    access.
-   **FR-08:** Administrators shall be able to manage project
    membership.
-   **FR-09:** Each project shall store the application name,
    description, and current version.

#### C. Bug Reporting and Evidence Collection

-   **FR-10:** Testers shall be able to submit bug reports for projects
    they belong to.
-   **FR-11:** A bug report shall include a title, description, steps to
    reproduce, expected result, actual result, and severity.
-   **FR-12:** The system shall generate a unique reference code for
    each bug report.
-   **FR-13:** Testers shall be able to attach screenshots and
    supporting files.
-   **FR-14:** The system shall support screen recording through the
    browser's screen-capture and MediaRecorder APIs, subject to explicit
    user permission.
-   **FR-15:** The system shall collect application console errors and
    configured client-side logs through an integration in the
    application being tested.
-   **FR-16:** The system shall collect available environment metadata,
    including browser, operating system, device type, screen resolution,
    page URL, timestamp, and application version.
-   **FR-17:** The system shall associate collected evidence and
    metadata with the relevant bug report.
-   **FR-18:** Testers shall be able to review the report and its
    attachments before submission.

#### D. Bug Verification and Tracking

-   **FR-19:** Developers and administrators shall be able to view bug
    reports permitted by their project access.
-   **FR-20:** Administrators shall be able to assign or reassign
    reports to developers.
-   **FR-21:** Developers shall be able to investigate reports and
    record findings.
-   **FR-22:** Developers shall be able to update bug report statuses.
-   **FR-23:** Authorized users shall be able to add comments to bug
    reports.
-   **FR-24:** Testers shall be able to view the status of their
    submitted reports.
-   **FR-25:** Testers or an authorized verifier shall be able to
    confirm a fix or reopen a report when the defect remains.
-   **FR-26:** The system shall retain the report's status history.

#### E. Dashboard and Notifications

-   **FR-27:** The system shall display project and bug-report summaries
    relevant to each user's role.
-   **FR-28:** The system shall display bug counts by status and
    severity.
-   **FR-29:** The system shall create in-app notifications for relevant
    events, including assignments, comments, and status changes.
-   **FR-30:** Users shall be able to view and mark their notifications
    as read.

### 1.4 Bug Status Lifecycle

Suggested statuses:

`SUBMITTED` → `UNDER_REVIEW` → `ASSIGNED` → `IN_PROGRESS` → `FIXED` →
`VERIFIED` → `CLOSED`

Additional statuses: `REJECTED`, `DUPLICATE`, and `REOPENED`.

Only authorized roles may perform status transitions. For example,
developers can mark a report as fixed, while a tester or designated
verifier can confirm the fix.

### 1.5 Scope and Assumptions

-   The first release is a web-based platform built with Next.js.
-   The platform manages testing projects and reports; it does not
    automatically discover every defect.
-   Screen recording requires the tester to grant browser permission and
    start capture.
-   Application console errors require a JavaScript SDK or
    instrumentation installed in the target application. The portal
    cannot inspect arbitrary browser tabs or unrelated applications.
-   Only metadata available through browser APIs will be collected.
    Browser APIs may restrict or omit some device details.
-   Evidence files are stored in object storage; relational report data
    is stored in PostgreSQL.

------------------------------------------------------------------------

## 2. Use-Case Diagram

The diagram shows the main interactions between the system's actors and
its functions.

``` mermaid
flowchart LR
    Admin[Administrator]
    Tester[Beta Tester]
    Dev[Developer]

    subgraph Platform["Crowdsourced Bug Reporting & Verification Platform"]
        UC1([Manage users])
        UC2([Manage projects])
        UC3([Manage project members])
        UC4([View and join projects])
        UC5([Submit bug report])
        UC6([Capture screen recording])
        UC7([Collect console logs])
        UC8([Collect environment metadata])
        UC9([Attach screenshots and files])
        UC10([View bug reports])
        UC11([Assign bug reports])
        UC12([Investigate and verify bugs])
        UC13([Update bug status])
        UC14([Add comments])
        UC15([Confirm fix or reopen report])
        UC16([View dashboard])
        UC17([Receive notifications])
    end

    Admin --> UC1
    Admin --> UC2
    Admin --> UC3
    Admin --> UC10
    Admin --> UC11
    Admin --> UC16

    Tester --> UC4
    Tester --> UC5
    Tester --> UC10
    Tester --> UC15
    Tester --> UC17

    Dev --> UC10
    Dev --> UC12
    Dev --> UC13
    Dev --> UC14
    Dev --> UC17
    Dev --> UC16

    UC5 -. "includes when permitted" .-> UC6
    UC5 -. "integrates with SDK" .-> UC7
    UC5 -. "includes" .-> UC8
    UC5 -. "optional attachment" .-> UC9
```

### Use-Case Summary

  -----------------------------------------------------------------------
  Actor                               Main use cases
  ----------------------------------- -----------------------------------
  Administrator                       Manage users, projects, project
                                      members, assignments, and
                                      dashboard.

  Beta Tester                         View/join projects, submit reports,
                                      attach evidence, and confirm fixes.

  Developer                           Review reports, investigate
                                      defects, update statuses, and
                                      comment.
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 3. Entity Relationship (ER) Diagram

The following ER diagram defines the proposed relational data model.

``` mermaid
erDiagram
    USER {
        string id PK
        string name
        string email UK
        string password_hash
        string role
        string account_status
        datetime created_at
        datetime updated_at
    }

    PROJECT {
        string id PK
        string name
        string description
        string application_name
        string application_version
        string status
        string created_by FK
        datetime created_at
        datetime updated_at
    }

    PROJECT_MEMBER {
        string id PK
        string project_id FK
        string user_id FK
        datetime joined_at
    }

    BUG_REPORT {
        string id PK
        string bug_code UK
        string project_id FK
        string tester_id FK
        string developer_id FK
        string title
        string description
        string steps_to_reproduce
        string expected_result
        string actual_result
        string severity
        string status
        datetime created_at
        datetime updated_at
    }

    EVIDENCE {
        string id PK
        string bug_report_id FK
        string type
        string file_url
        string file_name
        string mime_type
        int file_size
        datetime created_at
    }

    ENVIRONMENT {
        string id PK
        string bug_report_id FK
        string browser
        string operating_system
        string device_type
        string screen_resolution
        string page_url
        string application_version
        datetime captured_at
    }

    COMMENT {
        string id PK
        string bug_report_id FK
        string user_id FK
        string content
        datetime created_at
    }

    STATUS_HISTORY {
        string id PK
        string bug_report_id FK
        string changed_by FK
        string old_status
        string new_status
        datetime changed_at
    }

    NOTIFICATION {
        string id PK
        string user_id FK
        string bug_report_id FK
        string message
        boolean is_read
        datetime created_at
    }

    USER ||--o{ PROJECT : creates
    PROJECT ||--o{ PROJECT_MEMBER : has
    USER ||--o{ PROJECT_MEMBER : joins
    PROJECT ||--o{ BUG_REPORT : contains
    USER ||--o{ BUG_REPORT : submits
    USER o|--o{ BUG_REPORT : assigned_to
    BUG_REPORT ||--o{ EVIDENCE : has
    BUG_REPORT ||--o| ENVIRONMENT : records
    BUG_REPORT ||--o{ COMMENT : has
    USER ||--o{ COMMENT : writes
    BUG_REPORT ||--o{ STATUS_HISTORY : tracks
    USER ||--o{ STATUS_HISTORY : changes
    USER ||--o{ NOTIFICATION : receives
    BUG_REPORT o|--o{ NOTIFICATION : relates_to
```

### Entity Relationship Rules

-   A user can create multiple projects.
-   A project can have multiple members through `PROJECT_MEMBER`.
-   A user can participate in multiple projects.
-   A project can contain multiple bug reports.
-   Each bug report belongs to one project and is submitted by one
    tester.
-   A bug report may be assigned to one developer or remain unassigned.
-   A bug report can have multiple evidence records and comments.
-   Each bug report has at most one environment record.
-   Each status change is recorded in `STATUS_HISTORY`.
-   A user can receive multiple notifications.

### Database Implementation Notes

-   Use UUIDs for primary keys.
-   Add a unique constraint to `(project_id, user_id)` in
    `PROJECT_MEMBER`.
-   Add indexes to frequently queried fields such as `project_id`,
    `tester_id`, `developer_id`, `status`, and `created_at`.
-   Store file URLs and metadata in `EVIDENCE`; store actual files in
    object storage.
-   Use database enums or validated string values for roles, severity,
    and statuses.
-   Add appropriate foreign-key constraints and deletion rules.

------------------------------------------------------------------------

## 4. System Architecture

### 4.1 Architecture Style

Use a **modular monolithic architecture** with Next.js. The frontend,
backend endpoints, authentication, and business logic are maintained in
one Next.js project but separated into modules.

### 4.2 Architecture Diagram

``` mermaid
flowchart TB
    subgraph Users["Platform Users"]
        Admin[Administrator]
        Tester[Beta Tester]
        Developer[Developer]
    end

    subgraph Next["Next.js Application"]
        UI["Presentation Layer<br/>Pages, Components, Dashboards"]
        Auth["Authentication & RBAC"]
        Project["Project Management Module"]
        Bug["Bug Reporting Module"]
        Verify["Verification & Tracking Module"]
        Notify["Notification Module"]
        API["Route Handlers / Server Actions"]
        Service["Business Logic / Services"]
    end

    subgraph ClientCapture["Browser Evidence Collection"]
        Recorder["Screen Capture & MediaRecorder"]
        Logger["JavaScript Error Collector / SDK"]
        Metadata["Environment Metadata Collector"]
    end

    subgraph Infrastructure["Data and File Storage"]
        DB[("PostgreSQL")]
        ORM["Prisma ORM"]
        Storage[("Object / File Storage")]
    end

    Admin --> UI
    Tester --> UI
    Developer --> UI

    UI --> Auth
    UI --> API
    API --> Service
    Auth --> Service
    Service --> Project
    Service --> Bug
    Service --> Verify
    Service --> Notify

    Bug --> Recorder
    Bug --> Logger
    Bug --> Metadata

    Project --> ORM
    Bug --> ORM
    Verify --> ORM
    Notify --> ORM
    ORM --> DB

    Bug --> Storage
    Recorder --> Bug
    Logger --> Bug
    Metadata --> Bug
```

### 4.3 Technology Stack

  -----------------------------------------------------------------------
  Area                                Technology
  ----------------------------------- -----------------------------------
  Full-stack framework                Next.js App Router

  Language                            TypeScript

  UI                                  Tailwind CSS and shadcn/ui

  Database                            PostgreSQL

  ORM                                 Prisma

  Authentication                      Auth.js

  Authorization                       Role-Based Access Control (RBAC)

  Validation                          Zod

  Data fetching                       Server Components, Server Actions,
                                      Route Handlers; TanStack Query
                                      where needed

  Screen recording                    Browser Screen Capture API and
                                      MediaRecorder API

  Error collection                    JavaScript SDK / error
                                      instrumentation

  File storage                        S3-compatible object storage

  Notifications                       In-app notifications
  -----------------------------------------------------------------------

### 4.4 Evidence Collection Flow

1.  The tester opens a testing project and launches the target
    application.
2.  The tester starts screen recording and grants browser permission.
3.  The browser records the selected screen or tab using
    `getDisplayMedia()` and `MediaRecorder`.
4.  The target application uses the reporting SDK to capture configured
    JavaScript errors and console logs.
5.  The client collects available environment metadata.
6.  The tester reviews and submits the report.
7.  The Next.js backend validates the request, stores report data in
    PostgreSQL, and stores evidence files in object storage.
8.  The platform makes the report and its evidence available to
    authorized project members.

**Security and privacy:** Obtain consent before recording, validate
uploaded files, restrict evidence access to authorized project members,
and avoid collecting passwords, tokens, or other sensitive data in logs.

### 4.5 Suggested Next.js Project Structure

``` text
src/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   └── register/
│   ├── (dashboard)/
│   │   ├── admin/
│   │   ├── tester/
│   │   ├── developer/
│   │   ├── projects/
│   │   └── bug-reports/
│   └── api/
│       ├── projects/
│       ├── bug-reports/
│       ├── evidence/
│       └── notifications/
├── components/
│   ├── ui/
│   ├── layout/
│   └── shared/
├── features/
│   ├── auth/
│   ├── users/
│   ├── projects/
│   ├── bug-reports/
│   ├── evidence/
│   ├── verification/
│   └── notifications/
├── lib/
│   ├── auth/
│   ├── db/
│   ├── storage/
│   └── validations/
├── server/
│   ├── services/
│   └── permissions/
└── prisma/
    └── schema.prisma
```

------------------------------------------------------------------------

## 5. Implementation Plan

The project will be implemented incrementally using an Agile development
approach.

  -----------------------------------------------------------------------
  Phase                   Main Activities         Expected Deliverable
  ----------------------- ----------------------- -----------------------
  1\. Requirements and    Finalize requirements,  Approved system design
  Design                  use cases, ER diagram,  
                          architecture, and UI    
                          design.                 

  2\. Project Foundation  Set up Next.js,         Application foundation
                          TypeScript, PostgreSQL, 
                          Prisma, and             
                          authentication.         
                          Implement RBAC.         

  3\. User and Project    Implement user          User and project
  Management              management, project     modules
                          creation, invitations,  
                          and membership.         

  4\. Bug Reporting       Implement report        Bug reporting module
                          submission, validation, 
                          severity, screenshots,  
                          and report listing.     

  5\. Automated Evidence  Implement screen        Evidence collection
                          recording, JavaScript   module
                          error collection,       
                          metadata detection, and 
                          file storage.           

  6\. Verification and    Implement assignments,  Bug management module
  Tracking                comments, status        
                          transitions,            
                          verification, and       
                          history.                

  7\. Dashboard and       Implement role-specific Dashboard and
  Notifications           dashboards, statistics, notification modules
                          and in-app              
                          notifications.          

  8\. Testing and         Perform unit,           Tested and deployed
  Deployment              integration, and        application
                          end-to-end testing; fix 
                          defects and deploy.     
  -----------------------------------------------------------------------

### 5.1 Development Priorities

Implement features in this order:

1.  Database schema and authentication.
2.  Role-based access control.
3.  Project and membership management.
4.  Bug report creation and management.
5.  Evidence collection and file storage.
6.  Developer assignment and bug verification.
7.  Dashboard and notifications.
8.  Testing, security review, and deployment.

### 5.2 Testing Activities

-   **Unit testing:** Test individual services, validation rules, and
    business logic.
-   **Integration testing:** Test database operations, authentication,
    authorization, and API workflows.
-   **End-to-end testing:** Test complete workflows for administrators,
    testers, and developers.
-   **Evidence testing:** Verify recording permissions, log collection,
    metadata capture, upload handling, and evidence access.

------------------------------------------------------------------------

## 6. MVP Completion Criteria

The initial release is considered complete when:

-   [ ] Users can register and log in.
-   [ ] Role-based permissions are enforced.
-   [ ] Administrators can create and manage testing projects.
-   [ ] Testers can join projects.
-   [ ] Testers can submit structured bug reports.
-   [ ] Screen recordings can be captured with user permission.
-   [ ] Application console errors can be collected through the target
    application's SDK integration.
-   [ ] Environment metadata is collected and attached to reports.
-   [ ] Evidence files are stored and accessible to authorized users.
-   [ ] Developers can review, investigate, and update bug reports.
-   [ ] Bug assignments, comments, and status history work correctly.
-   [ ] Testers can track reports and confirm fixes.
-   [ ] Dashboards and in-app notifications work.
-   [ ] Main workflows pass testing.

## 7. Project Scope Summary

### Included in the Initial Release

-   Full-stack Next.js web application.
-   Administrator, beta tester, and developer roles.
-   Project and membership management.
-   Structured bug reporting.
-   Browser-based screen recording with permission.
-   JavaScript console error collection through an SDK.
-   Automatic environment metadata collection.
-   Evidence and attachment management.
-   Bug assignment, verification, and tracking.
-   Dashboards and in-app notifications.

### Future Enhancements

-   Native Android and iOS reporting SDKs.
-   GitHub issue integration.
-   AI-assisted bug categorization and duplicate detection.
-   Advanced testing analytics.
-   Automated crash reporting for mobile applications.

------------------------------------------------------------------------

## 8. Implementation Guidance for the Code Editor

Treat this README as the project's functional and architectural
specification.

Before implementing features:

1.  Inspect the existing project structure and dependencies.
2.  Follow the architecture and database relationships defined in this
    document.
3.  Implement one module at a time.
4.  Use TypeScript, reusable components, server-side validation, and
    centralized authorization.
5.  Do not implement placeholder functionality for core requirements.
6.  Verify each module before proceeding to the next.
7.  Keep the database schema and documentation synchronized with
    implementation decisions.

**Primary objective:** Deliver a working crowdsourced bug reporting
platform that connects bug discovery, automated evidence collection,
developer investigation, and bug verification in one centralized Next.js
application.
