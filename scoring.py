LEVELS = {
    "low": {
        "label": "Low",
        "points": 1,
        "color": "Red",
        "css_class": "level-low",
    },
    "medium_low": {
        "label": "Medium Low",
        "points": 2,
        "color": "Orange",
        "css_class": "level-medium-low",
    },
    "medium": {
        "label": "Medium",
        "points": 3,
        "color": "Blue",
        "css_class": "level-medium",
    },
    "high": {
        "label": "High",
        "points": 4,
        "color": "Green",
        "css_class": "level-high",
    },
}

LEVEL_OPTIONS = [
    {"key": key, **value}
    for key, value in LEVELS.items()
]

PARAMETERS = [
    {"key": "parameter_1", "label": "Parameter 1"},
    {"key": "parameter_2", "label": "Parameter 2"},
    {"key": "parameter_3", "label": "Parameter 3"},
    {"key": "parameter_4", "label": "Parameter 4"},
]

MAXIMUM_POINTS = len(PARAMETERS) * max(level["points"] for level in LEVELS.values())


def build_default_selections():
    return {parameter["key"]: "low" for parameter in PARAMETERS}


def sanitize_level(level_key):
    if level_key in LEVELS:
        return level_key

    return "low"


def overall_level_from_total(total_points):
    percentage = total_points / MAXIMUM_POINTS

    if percentage <= 0.25:
        return "low"
    if percentage <= 0.50:
        return "medium_low"
    if percentage <= 0.75:
        return "medium"
    return "high"


def calculate_customer_score(selections):
    selected_levels = {}
    parameter_results = []
    total_points = 0

    for parameter in PARAMETERS:
        level_key = sanitize_level(selections.get(parameter["key"], "low"))
        level = LEVELS[level_key]

        selected_levels[parameter["key"]] = level_key
        total_points += level["points"]
        parameter_results.append(
            {
                "parameter_key": parameter["key"],
                "parameter_label": parameter["label"],
                "level_key": level_key,
                "level_label": level["label"],
                "points": level["points"],
                "color": level["color"],
                "css_class": level["css_class"],
            }
        )

    overall_key = overall_level_from_total(total_points)
    overall = {"key": overall_key, **LEVELS[overall_key]}

    return {
        "selected_levels": selected_levels,
        "parameter_results": parameter_results,
        "total_points": total_points,
        "maximum_points": MAXIMUM_POINTS,
        "average_points": round(total_points / len(PARAMETERS), 2),
        "overall": overall,
    }
