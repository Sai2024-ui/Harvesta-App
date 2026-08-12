/**
 * Clovy AI API Service
 * Calls the Python/Flask backend endpoint at http://localhost:5000/api/ai
 *
 * @param {FormData} formData - FormData containing "prompt" and optional "file"
 * @returns {Promise<{ success: boolean, response?: string, error?: string }>} API response
 */
export async function askClovy(formData) {
  try {
    const res = await fetch("http://localhost:5000/api/ai", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      throw new Error(`Clovy AI service error (HTTP ${res.status})`);
    }

    const data = await res.json();
    return data;
  } catch (error) {
    console.error("askClovy service error:", error);
    throw error;
  }
}
