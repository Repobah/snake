# Customer Score Calculator

This project is a small Flask application that calculates how many points a customer has based on four parameters.

## Score Rules

- `Low` = 1 point and red
- `Medium Low` = 2 points and orange
- `Medium` = 3 points and blue
- `High` = 4 points and green

The app adds the points from the four parameters and shows the total, the average, and the overall level.

## Step By Step: Run The Project

1. Create a virtual environment:

   ```bash
   python3 -m venv .venv
   ```

2. Activate the virtual environment:

   On macOS or Linux:

   ```bash
   source .venv/bin/activate
   ```

3. Install Flask:

   ```bash
   pip install -r requirements.txt
   ```

4. Start the Flask app:

   ```bash
   python3 app.py
   ```

5. Open this URL in your browser:

   ```text
   http://127.0.0.1:5000
   ```

6. Select a value for each parameter and click `Calculate score`.

## Step By Step: Run The Tests

With the virtual environment activated, run:

```bash
python3 -m unittest tests/test_scoring.py
```

## Project Structure

- `app.py`: Flask server
- `scoring.py`: score rules and score calculation
- `templates/index.html`: Flask HTML template
- `static/styles.css`: page styles
- `tests/test_scoring.py`: unit tests

## Step By Step: Commit And Push To GitHub

1. Check the changed files:

   ```bash
   git status
   ```

2. Add the files:

   ```bash
   git add .
   ```

3. Create the commit:

   ```bash
   git commit -m "Add Flask customer score calculator"
   ```

4. Push to GitHub:

   ```bash
   git push origin master
   ```
