import copy
import unittest

from src import app as activity_app


class StudentDirectoryTests(unittest.TestCase):
    def setUp(self):
        self.original_students = copy.deepcopy(activity_app.students)
        self.original_activities = copy.deepcopy(activity_app.activities)

    def tearDown(self):
        activity_app.students.clear()
        activity_app.students.update(self.original_students)
        activity_app.activities.clear()
        activity_app.activities.update(self.original_activities)

    def test_saving_profile_updates_existing_signup_student(self):
        original_id = activity_app.students["michael@mergington.edu"]["id"]
        profile = activity_app.StudentProfileInput(
            name="  Alex Student  ",
            email="michael@mergington.edu",
            grade="  10  "
        )

        result = activity_app.save_student_profile(profile)
        student = activity_app.get_students(search="alex")[0]

        self.assertEqual(result["name"], "Alex Student")
        self.assertEqual(result["grade"], "10")
        self.assertEqual(result["id"], original_id)
        self.assertEqual(student["activities"], ["Chess Club"])

    def test_new_signup_appears_in_searchable_directory(self):
        activity_app.signup_for_activity("Chess Club", "sam@mergington.edu")

        student = activity_app.get_students(search="sam@mergington.edu")[0]

        self.assertEqual(student["name"], "")
        self.assertEqual(student["activities"], ["Chess Club"])
        self.assertEqual(
            activity_app.get_students(search=str(student["id"])),
            [student]
        )

    def test_profile_requires_name_and_email(self):
        with self.assertRaises(activity_app.HTTPException):
            activity_app.save_student_profile(
                activity_app.StudentProfileInput(name=" ", email="student@example.com")
            )

        with self.assertRaises(activity_app.HTTPException):
            activity_app.save_student_profile(
                activity_app.StudentProfileInput(name="Student", email="invalid")
            )


if __name__ == "__main__":
    unittest.main()
