from flask import Flask, render_template, request

from scoring import LEVEL_OPTIONS, PARAMETERS, build_default_selections, calculate_customer_score

app = Flask(__name__)


@app.route("/", methods=["GET", "POST"])
def index():
    selected_levels = build_default_selections()
    score_card = None

    if request.method == "POST":
        selected_levels = {
            parameter["key"]: request.form.get(parameter["key"], "low")
            for parameter in PARAMETERS
        }
        score_card = calculate_customer_score(selected_levels)
        selected_levels = score_card["selected_levels"]

    return render_template(
        "index.html",
        level_options=LEVEL_OPTIONS,
        parameters=PARAMETERS,
        score_card=score_card,
        selected_levels=selected_levels,
    )


if __name__ == "__main__":
    app.run(debug=True)
