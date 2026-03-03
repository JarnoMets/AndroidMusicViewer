use serde::{Deserialize, Serialize};
use std::sync::Mutex;
use tauri::State;

pub struct ApiState {
    pub base_url: Mutex<String>,
    pub token: Mutex<Option<String>>,
}

impl ApiState {
    pub fn new(base_url: String) -> Self {
        Self {
            base_url: Mutex::new(base_url),
            token: Mutex::new(None),
        }
    }
}

// ============ Data Types ============

#[derive(Debug, Serialize, Deserialize)]
pub struct User {
    pub id: String,
    pub email: String,
    pub name: String,
    pub avatar_url: Option<String>,
    pub is_admin: bool,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct AuthResponse {
    pub token: String,
    pub user: User,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct MusicFile {
    pub id: String,
    pub title: String,
    pub artist: Option<String>,
    pub album: Option<String>,
    pub genre: Option<String>,
    pub guessed_genre: Option<String>,
    pub release_date: Option<String>,
    pub duration: Option<i64>,
    pub file_path: String,
    pub bpm: Option<f64>,
    pub initial_key: Option<String>,
    pub metadata_analyzed: Option<bool>,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Playlist {
    pub id: String,
    pub name: String,
    pub description: Option<String>,
    pub track_count: Option<i64>,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct PlaylistWithTracks {
    pub id: String,
    pub name: String,
    pub description: Option<String>,
    pub tracks: Vec<MusicFile>,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ArtistSummary {
    pub name: String,
    pub genre: Option<String>,
    pub song_count: i64,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct GenreSummary {
    pub name: String,
    pub track_count: i64,
    pub id: Option<String>,
    pub description: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct MusicStats {
    pub total_count: i64,
    pub total_duration: i64,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct InternetStream {
    pub id: String,
    pub name: String,
    pub url: String,
    pub genre: Option<String>,
    pub description: Option<String>,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ApiError {
    pub error: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct GoogleAuthUrlResponse {
    pub url: String,
}

#[derive(Debug, Serialize, Deserialize, Default)]
pub struct MusicFilesParams {
    pub search: Option<String>,
    pub genre: Option<String>,
    pub artist: Option<String>,
    pub sort: Option<String>,
    pub order: Option<String>,
    pub limit: Option<i64>,
    pub offset: Option<i64>,
}

#[derive(Debug, Serialize, Deserialize, Default)]
pub struct MusicStatsParams {
    pub search: Option<String>,
    pub genre: Option<String>,
    pub artist: Option<String>,
}

// ============ Helpers ============

fn get_client() -> Result<reqwest::Client, String> {
    reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(30))
        .build()
        .map_err(|e| e.to_string())
}

fn get_base_url(state: &State<ApiState>) -> Result<String, String> {
    state
        .base_url
        .lock()
        .map_err(|e| e.to_string())
        .map(|u| u.clone())
}

fn get_auth_header(state: &State<ApiState>) -> Option<String> {
    state.token.lock().ok()?.clone()
}

// ============ Settings Commands ============

// Remove or comment out unused functions
/*
#[tauri::command]
pub fn get_api_url(state: State<ApiState>) -> Result<String, String> {
    let base_url = state.base_url.lock().map_err(|e| e.to_string())?;
    Ok(base_url.clone())
}

#[tauri::command]
pub fn set_api_url(state: State<ApiState>, url: String) -> Result<(), String> {
    let mut config = state.config.lock().map_err(|e| e.to_string())?;
    config.api_url = url;
    Ok(())
}
*/

// ============ Auth Commands ============

#[tauri::command]
pub async fn google_auth(
    state: State<'_, ApiState>,
    id_token: String,
) -> Result<AuthResponse, String> {
    let client = get_client()?;
    let base_url = get_base_url(&state)?;

    let response = client
        .post(format!("{}/auth/google/mobile", base_url))
        .json(&serde_json::json!({
            "id_token": id_token
        }))
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if response.status().is_success() {
        let auth: AuthResponse = response.json().await.map_err(|e| e.to_string())?;
        let mut token = state.token.lock().map_err(|e| e.to_string())?;
        *token = Some(auth.token.clone());
        Ok(auth)
    } else {
        let error: ApiError = response
            .json()
            .await
            .unwrap_or(ApiError {
                error: "Google authentication failed".to_string(),
            });
        Err(error.error)
    }
}

#[tauri::command]
pub async fn get_google_auth_url(state: State<'_, ApiState>) -> Result<String, String> {
    let client = get_client()?;
    let base_url = get_base_url(&state)?;

    let response = client
        .get(format!("{}/auth/google/url", base_url))
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if response.status().is_success() {
        let data: GoogleAuthUrlResponse = response.json().await.map_err(|e| e.to_string())?;
        Ok(data.url)
    } else {
        Err("Failed to get Google auth URL".to_string())
    }
}

#[tauri::command]
pub async fn google_auth_code(
    state: State<'_, ApiState>,
    code: String,
) -> Result<AuthResponse, String> {
    let client = get_client()?;
    let base_url = get_base_url(&state)?;

    let response = client
        .post(format!("{}/auth/google/callback", base_url))
        .json(&serde_json::json!({
            "code": code
        }))
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if response.status().is_success() {
        let auth: AuthResponse = response.json().await.map_err(|e| e.to_string())?;
        let mut token = state.token.lock().map_err(|e| e.to_string())?;
        *token = Some(auth.token.clone());
        Ok(auth)
    } else {
        let error: ApiError = response
            .json()
            .await
            .unwrap_or(ApiError {
                error: "Google authentication failed".to_string(),
            });
        Err(error.error)
    }
}

#[tauri::command]
pub async fn get_me(state: State<'_, ApiState>) -> Result<User, String> {
    let client = get_client()?;
    let base_url = get_base_url(&state)?;
    let token = get_auth_header(&state).ok_or("Not authenticated")?;

    let response = client
        .get(format!("{}/me", base_url))
        .header("Authorization", format!("Bearer {}", token))
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if response.status().is_success() {
        response.json().await.map_err(|e| e.to_string())
    } else {
        Err("Failed to get user info".to_string())
    }
}

// ============ Music Commands ============

#[tauri::command]
pub async fn get_music_files(
    state: State<'_, ApiState>,
    params: MusicFilesParams,
) -> Result<Vec<MusicFile>, String> {
    let client = get_client()?;
    let base_url = get_base_url(&state)?;
    let token = get_auth_header(&state).ok_or("Not authenticated")?;

    let mut query_params = Vec::new();
    if let Some(ref s) = params.search {
        query_params.push(("search", s.clone()));
    }
    if let Some(ref g) = params.genre {
        query_params.push(("genre", g.clone()));
    }
    if let Some(ref a) = params.artist {
        query_params.push(("artist", a.clone()));
    }
    if let Some(ref s) = params.sort {
        query_params.push(("sort", s.clone()));
    }
    if let Some(ref o) = params.order {
        query_params.push(("order", o.clone()));
    }
    if let Some(l) = params.limit {
        query_params.push(("limit", l.to_string()));
    }
    if let Some(o) = params.offset {
        query_params.push(("offset", o.to_string()));
    }

    let response = client
        .get(format!("{}/music", base_url))
        .header("Authorization", format!("Bearer {}", token))
        .query(&query_params)
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if response.status().is_success() {
        response.json().await.map_err(|e| e.to_string())
    } else {
        Err("Failed to fetch music files".to_string())
    }
}

#[tauri::command]
pub async fn get_all_cached_tracks(state: State<'_, ApiState>) -> Result<Vec<MusicFile>, String> {
    let client = get_client()?;
    let base_url = get_base_url(&state)?;
    let token = get_auth_header(&state).ok_or("Not authenticated")?;

    let response = client
        .get(format!("{}/music/all-cached", base_url))
        .header("Authorization", format!("Bearer {}", token))
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if response.status().is_success() {
        response.json().await.map_err(|e| e.to_string())
    } else {
        Err("Failed to fetch cached tracks".to_string())
    }
}

#[tauri::command]
pub async fn get_music_stats(
    state: State<'_, ApiState>,
    params: MusicStatsParams,
) -> Result<MusicStats, String> {
    let client = get_client()?;
    let base_url = get_base_url(&state)?;
    let token = get_auth_header(&state).ok_or("Not authenticated")?;

    let mut query_params = Vec::new();
    if let Some(ref s) = params.search {
        query_params.push(("search", s.clone()));
    }
    if let Some(ref g) = params.genre {
        query_params.push(("genre", g.clone()));
    }
    if let Some(ref a) = params.artist {
        query_params.push(("artist", a.clone()));
    }

    let response = client
        .get(format!("{}/music/stats", base_url))
        .header("Authorization", format!("Bearer {}", token))
        .query(&query_params)
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if response.status().is_success() {
        response.json().await.map_err(|e| e.to_string())
    } else {
        Err("Failed to fetch music stats".to_string())
    }
}

#[tauri::command]
pub async fn get_music_file(state: State<'_, ApiState>, id: String) -> Result<MusicFile, String> {
    let client = get_client()?;
    let base_url = get_base_url(&state)?;
    let token = get_auth_header(&state).ok_or("Not authenticated")?;

    let response = client
        .get(format!("{}/music/{}", base_url, id))
        .header("Authorization", format!("Bearer {}", token))
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if response.status().is_success() {
        response.json().await.map_err(|e| e.to_string())
    } else {
        Err("Failed to fetch music file".to_string())
    }
}

#[tauri::command]
pub async fn get_stream_url(state: State<'_, ApiState>, id: String) -> Result<String, String> {
    let base_url = get_base_url(&state)?;
    let token = get_auth_header(&state).ok_or("Not authenticated")?;
    // Return the streaming URL with token as query param (for audio element)
    Ok(format!("{}/music/{}/stream?token={}", base_url, id, token))
}

// ============ Playlist Commands ============

#[tauri::command]
pub async fn get_playlists(state: State<'_, ApiState>) -> Result<Vec<Playlist>, String> {
    let client = get_client()?;
    let base_url = get_base_url(&state)?;
    let token = get_auth_header(&state).ok_or("Not authenticated")?;

    let response = client
        .get(format!("{}/playlists", base_url))
        .header("Authorization", format!("Bearer {}", token))
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if response.status().is_success() {
        response.json().await.map_err(|e| e.to_string())
    } else {
        Err("Failed to fetch playlists".to_string())
    }
}

#[tauri::command]
pub async fn get_playlist(
    state: State<'_, ApiState>,
    id: String,
) -> Result<PlaylistWithTracks, String> {
    let client = get_client()?;
    let base_url = get_base_url(&state)?;
    let token = get_auth_header(&state).ok_or("Not authenticated")?;

    let response = client
        .get(format!("{}/playlists/{}", base_url, id))
        .header("Authorization", format!("Bearer {}", token))
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if response.status().is_success() {
        response.json().await.map_err(|e| e.to_string())
    } else {
        Err("Failed to fetch playlist".to_string())
    }
}

// ============ Artist Commands ============

#[tauri::command]
pub async fn get_artists_cached(state: State<'_, ApiState>) -> Result<Vec<ArtistSummary>, String> {
    let client = get_client()?;
    let base_url = get_base_url(&state)?;
    let token = get_auth_header(&state).ok_or("Not authenticated")?;

    let response = client
        .get(format!("{}/artists/cached", base_url))
        .header("Authorization", format!("Bearer {}", token))
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if response.status().is_success() {
        response.json().await.map_err(|e| e.to_string())
    } else {
        Err("Failed to fetch artists".to_string())
    }
}

#[tauri::command]
pub async fn get_artist_music(
    state: State<'_, ApiState>,
    artist: String,
) -> Result<Vec<MusicFile>, String> {
    let client = get_client()?;
    let base_url = get_base_url(&state)?;
    let token = get_auth_header(&state).ok_or("Not authenticated")?;

    let encoded_artist =
        percent_encoding::utf8_percent_encode(&artist, percent_encoding::NON_ALPHANUMERIC)
            .to_string();

    let response = client
        .get(format!("{}/artists/{}", base_url, encoded_artist))
        .header("Authorization", format!("Bearer {}", token))
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if response.status().is_success() {
        response.json().await.map_err(|e| e.to_string())
    } else {
        Err("Failed to fetch artist music".to_string())
    }
}

// ============ Genre Commands ============

#[tauri::command]
pub async fn get_genres(state: State<'_, ApiState>) -> Result<Vec<GenreSummary>, String> {
    let client = get_client()?;
    let base_url = get_base_url(&state)?;
    let token = get_auth_header(&state).ok_or("Not authenticated")?;

    let response = client
        .get(format!("{}/genres", base_url))
        .header("Authorization", format!("Bearer {}", token))
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if response.status().is_success() {
        response.json().await.map_err(|e| e.to_string())
    } else {
        Err("Failed to fetch genres".to_string())
    }
}

// ============ Stream Commands ============

#[tauri::command]
pub async fn get_streams(state: State<'_, ApiState>) -> Result<Vec<InternetStream>, String> {
    let client = get_client()?;
    let base_url = get_base_url(&state)?;
    let token = get_auth_header(&state).ok_or("Not authenticated")?;

    let response = client
        .get(format!("{}/streams", base_url))
        .header("Authorization", format!("Bearer {}", token))
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if response.status().is_success() {
        response.json().await.map_err(|e| e.to_string())
    } else {
        Err("Failed to fetch streams".to_string())
    }
}

// ============ Deck Commands ============

#[tauri::command]
pub async fn detect_bpm(state: State<'_, ApiState>, id: String) -> Result<serde_json::Value, String> {
    let client = get_client()?;
    let base_url = get_base_url(&state)?;
    let token = get_auth_header(&state).ok_or("Not authenticated")?;

    let response = client
        .post(format!("{}/music/{}/bpm-detect", base_url, id))
        .header("Authorization", format!("Bearer {}", token))
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if response.status().is_success() {
        response.json().await.map_err(|e| e.to_string())
    } else {
        Err("Failed to detect BPM".to_string())
    }
}

#[tauri::command]
pub async fn get_autoplay_config(state: State<'_, ApiState>) -> Result<serde_json::Value, String> {
    let client = get_client()?;
    let base_url = get_base_url(&state)?;
    let token = get_auth_header(&state).ok_or("Not authenticated")?;

    let response = client
        .get(format!("{}/autoplay/config", base_url))
        .header("Authorization", format!("Bearer {}", token))
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if response.status().is_success() {
        response.json().await.map_err(|e| e.to_string())
    } else {
        Err("Failed to fetch autoplay config".to_string())
    }
}

#[tauri::command]
pub async fn update_autoplay_config(
    state: State<'_, ApiState>,
    match_time: f64,
    overlap: f64,
    exit_time: f64,
) -> Result<(), String> {
    let client = get_client()?;
    let base_url = get_base_url(&state)?;
    let token = get_auth_header(&state).ok_or("Not authenticated")?;

    let response = client
        .put(format!("{}/autoplay/config", base_url))
        .header("Authorization", format!("Bearer {}", token))
        .json(&serde_json::json!({
            "match_time_seconds": match_time,
            "overlap_seconds": overlap,
            "exit_time_seconds": exit_time,
        }))
        .send()
        .await
        .map_err(|e| e.to_string())?;

    if response.status().is_success() {
        Ok(())
    } else {
        Err("Failed to update autoplay config".to_string())
    }
}
