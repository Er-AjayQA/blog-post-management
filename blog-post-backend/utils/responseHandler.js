const response = async (
  res,
  statusCode,
  successStatus,
  message,
  data = null
) => {
  try {
    if (!res) {
      throw new Error("Response object missing");
    }

    if (typeof statusCode !== "number") {
      throw new Error("Status code must be number");
    }

    const responseObject = {
      success: successStatus,
      message,
      data,
    };

    return res.status(statusCode).json(responseObject);
  } catch (error) {
    console.error("Response handler error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error in response handler",
    });
  }
};

// ********* Exports ********* //
module.exports = response;
