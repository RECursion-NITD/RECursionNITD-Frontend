/* eslint-disable */
// define apis for login with google
export const loginWithGoogle = async (token) => {
  const baseUrl = process.env.REACT_APP_BACKEND_URL || "";
  try {
    const response = await fetch(`${baseUrl}/api/token/google/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        token: token,
      }),
    });

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return {
        response: `Server returned status ${response.status}`,
      };
    }

    const data = await response.json();
    return data;
  } catch (err) {
    return {
      response: err?.message || "Network error while contacting server",
    };
  }
};
