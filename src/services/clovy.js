/**
 * Clovy AI API Service
 * Calls the Python/Flask backend.
 *
 * @param {FormData} formData - FormData containing "prompt" and optional "file"
 * @returns {Promise<{ success: boolean, response?: string, error?: string }>} API response
 */
export async function askClovy(formData) {
  try {
    const baseUrl =
      process.env.NEXT_PUBLIC_BRAIN2_API ||
      "http://localhost:5000";

    const res = await fetch(`${baseUrl}/api/ai`, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      throw new Error(`Clovy AI service error (HTTP ${res.status})`);
    }
    console.log(`Url: ${baseUrl}/api/ai`);
    const data = await res.json();
    return data;
  } catch (error) {
    console.error("askClovy service error:", error);
    throw error;
  }
}