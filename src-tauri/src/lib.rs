use serde::{Deserialize, Serialize};
use tauri::Manager;

mod api;
mod google_signin;

#[derive(Debug, Serialize, Deserialize)]
pub struct ApiError {
    pub error: String,
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default();

    #[cfg(not(target_os = "android"))]
    let builder = builder.plugin(tauri_plugin_shell::init());

    builder
        .invoke_handler(tauri::generate_handler![
            // Auth
            api::google_auth,
            api::get_google_auth_url,
            api::google_auth_code,
            api::get_me,
            // Music
            api::get_music_files,
            api::get_all_cached_tracks,
            api::get_music_stats,
            api::get_music_file,
            api::get_stream_url,
            // Playlists
            api::get_playlists,
            api::get_playlist,
            // Artists
            api::get_artists_cached,
            api::get_artist_music,
            // Genres
            api::get_genres,
            // Streams
            api::get_streams,
            // Decks
            api::detect_bpm,
            api::get_autoplay_config,
            api::update_autoplay_config,
            // Google Sign-In
            google_signin::native_google_sign_in,
        ])
        .setup(|app| {
            let api_state = api::ApiState::new("https://music.jarnomets.com/api".to_string());
            app.manage(api_state);
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
