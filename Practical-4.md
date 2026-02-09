Name Jaimin Gondaliya
Enrollment No 23162171007
Semester 5
Branch Cyber Security
Class A
Batch 52

Institute of Computer Technology
B.Tech - Computer Science and Engineering

Subject: Identity and Access Management (IAM)
Course Code: 2CSE507

Practical – 4

Title: Creating and Assigning Roles, Sessions, and Events in Keycloak

Submitted By:

1. Steps and Procedure

1.1 Access Keycloak Admin Console
- Open a web browser.
- Navigate to: http://localhost:8080
- Click on Administration Console.
- Enter admin credentials and log in.

1.2 Creating a Realm Role
- From the left panel, go to Roles → Realm Roles.
- Click on Create Role.
- Enter:
  - Role Name: student_role
  - Description: Role for student users
- Click Save.
- Go to student_role -> Associated role
- Click Assign role → realm role
- Search for the admin and select it.

1.3 Creating a User and Assigning Role
- Navigate to Users in the left panel.
- Click Add User.
- Fill details:
  - Username: jaimin
  - Email: admin@jaimin.io
  - First Name: Test
  - Last Name: User
- Click Save.
- Go to Role Mappings tab for that user.
- From Available Roles, select student_role.
- Click Add Selected.

1.4 Session Management
- After assigning the role, login as the created user.
- Navigate to Sessions from the admin console.
- Here you can see the active sessions of users.
- This helps in monitoring logged-in users and their activity.

1.5 Event Monitoring
- Go to Events tab to view logs of actions (like role assignment, user login, logout).
- This helps administrators track user activities.

2. Explanation of Commands/Steps
- Role: Defines a set of permissions within the Keycloak realm.
- Role Assign: Mapping a user to a specific role so that they inherit its permissions.
- Realm Role: A global role available across the entire realm.
- Role Mapping: The process of assigning one or more roles to a user.
- Session: Represents the active login of a user, useful for monitoring user activity.
- Event: Logs actions such as user login, role assignment, and logout, helping in auditing and security checks.

Conclusion:
In this practical, we explored the process of creating and assigning roles in Keycloak, along with managing sessions and monitoring events. These features are crucial for ensuring secure identity and access management within an organization. Properly defining roles, tracking sessions, and auditing events enhances both security and accountability in IAM systems.
