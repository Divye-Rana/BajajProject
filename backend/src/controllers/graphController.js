const { processGraph } = require('../utils/graphProcessor');

// Configure student details via environment variables or fall back to default credentials
const USER_ID = process.env.USER_ID || "divyerana_22112004";
const EMAIL_ID = process.env.EMAIL_ID || "divye0329.be23@chitkara.edu.in";
const COLLEGE_ROLL_NUMBER = process.env.COLLEGE_ROLL_NUMBER || "2310990329";

/**
 * Controller to handle POST /bfhl
 */
function processGraphController(req, res) {
  try {
    const { data } = req.body;

    if (!data) {
      return res.status(400).json({
        is_success: false,
        error: "Missing 'data' field in request body. It must be an array of edges."
      });
    }

    if (!Array.isArray(data)) {
      return res.status(400).json({
        is_success: false,
        error: "'data' field must be an array of strings representing edges (e.g. ['A->B', 'B->C'])."
      });
    }

    // Call the utility function to perform validation, tree building, and cycle detection
    const processedResult = processGraph(data);

    // Return the response in the specified format
    return res.status(200).json({
      user_id: USER_ID,
      email_id: EMAIL_ID,
      college_roll_number: COLLEGE_ROLL_NUMBER,
      ...processedResult
    });

  } catch (error) {
    console.error("Error in processGraphController:", error);
    return res.status(500).json({
      is_success: false,
      error: "An internal server error occurred while processing the graph."
    });
  }
}

module.exports = {
  processGraphController
};
