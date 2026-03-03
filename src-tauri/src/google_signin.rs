#[tauri::command]
pub async fn native_google_sign_in(_web_client_id: String) -> Result<serde_json::Value, String> {
    Err("Please use the AndroidGoogleSignIn JavaScript interface on Android".to_string())
}
