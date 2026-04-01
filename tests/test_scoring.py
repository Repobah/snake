import unittest

from scoring import calculate_customer_score


class CustomerScoreTests(unittest.TestCase):
    def test_all_low_levels_return_minimum_score(self):
        score_card = calculate_customer_score(
            {
                "parameter_1": "low",
                "parameter_2": "low",
                "parameter_3": "low",
                "parameter_4": "low",
            }
        )

        self.assertEqual(score_card["total_points"], 4)
        self.assertEqual(score_card["overall"]["key"], "low")

    def test_mixed_levels_return_expected_total(self):
        score_card = calculate_customer_score(
            {
                "parameter_1": "low",
                "parameter_2": "medium_low",
                "parameter_3": "medium",
                "parameter_4": "high",
            }
        )

        self.assertEqual(score_card["total_points"], 10)
        self.assertEqual(score_card["overall"]["key"], "medium")
        self.assertEqual(score_card["average_points"], 2.5)

    def test_invalid_level_falls_back_to_low(self):
        score_card = calculate_customer_score(
            {
                "parameter_1": "unknown",
                "parameter_2": "high",
                "parameter_3": "medium",
                "parameter_4": "medium_low",
            }
        )

        self.assertEqual(score_card["selected_levels"]["parameter_1"], "low")
        self.assertEqual(score_card["total_points"], 10)


if __name__ == "__main__":
    unittest.main()
