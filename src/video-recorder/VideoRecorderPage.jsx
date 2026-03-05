import localforage from "localforage";
import PendingVideosPage from "./PendingVideosPage"; // Import new page
localforage.config({ name: "VideoRecorder", storeName: "offline_videos" });
import AuthModal from "./components/AuthModal";
import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import { Routes, Route, useNavigate } from "react-router-dom";
import "./video-recorder.css";


// ────────────────────────────────────────────────
// VIDEO LIST PAGE COMPONENT
// ────────────────────────────────────────────────
const VideosPage = ({ videos, showToast }) => {
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");

  const filteredVideos = videos.filter((v) => {
    if (!v.userId) return false;
    const fullName = `${v.userId.firstName} ${v.userId.lastName}`.toLowerCase();
    return fullName.includes(searchQuery.toLowerCase());
  });

  return (
    <div className="videos-page" style={{ minHeight: "100vh" }}>
      <div className="videos-header">
        <h1 className="page-title glow" style={{ margin: 0, textAlign: "left" }}>
          Saved Videos
        </h1>

        <div className="header-buttons" style={{ flexGrow: 1, justifyContent: "flex-end", width: "100%" }}>
          <input
            type="text"
            placeholder="Search by First or Last Name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="btn-fetch"
            style={{
              padding: "12px 20px",
              borderRadius: "8px",
              textTransform: "none",
              fontSize: "0.9rem",
              flex: "1 1 250px",
              maxWidth: "210px",
              marginRight: "auto"
            }}
          />

          <button
            className="btn btn-fetch"
            onClick={() => window.location.href = `/api/video/videos/export-csv`}
          >
            Export CSV
          </button>

          <button
            className="btn btn-start"
            onClick={() => window.location.href = "/admin/dashboard"}
          >
            Back to Dashboard
          </button>
        </div>
      </div>

      {filteredVideos.length === 0 ? (
        <p className="empty-text fade-in">No videos available.</p>
      ) : (
        <div className="videos-grid fade-in">
          {filteredVideos.map((v) => (
            <div key={v._id} className="video-card slide-up">
              <video controls src={v.cloudinaryUrl} className="video-thumb" />
              <div className="video-details" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                <p className="video-duration">⏱ {v.duration}s</p>

                <p style={{ color: "var(--color-accent-primary)", fontWeight: "bold", width: '100%' }}>
                  👤 {v.userId ? `${v.userId.firstName} ${v.userId.lastName}` : "Unknown User"}
                </p>

                <div style={{ display: 'flex', gap: '5px', width: '100%', marginTop: '5px' }}>
                  {/* DOWNLOAD BUTTON */}
                  <button
                    className="btn-download"
                    onClick={async () => {
                      try {
                        const response = await fetch(v.cloudinaryUrl);
                        const blob = await response.blob();
                        const url = window.URL.createObjectURL(blob);
                        const link = document.createElement('a');
                        link.href = url;
                        // Set the filename
                        link.setAttribute('download', `video-${v._id}.webm`);
                        document.body.appendChild(link);
                        link.click();
                        link.parentNode.removeChild(link);
                        window.URL.revokeObjectURL(url);
                        showToast("Download started!");
                      } catch (error) {
                        showToast("Download failed. Try again.");
                      }
                    }}
                  >
                    Download
                  </button>

                  {/* DELETE BUTTON */}
                  <button
                    className="btn btn-fetch"
                    style={{ fontSize: '0.8rem', padding: '5px 10px', backgroundColor: '#ff4444', border: 'none' }}
                    onClick={async () => {
                      try {
                        const res = await axios.delete(`/api/video/videos/${v._id}`);
                        if (res.status === 200) {
                          showToast("Video deleted!");
                          setTimeout(() => window.location.reload(), 1500);
                        }
                      } catch (err) {
                        showToast("Failed to delete video");
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>

                <p className="video-date" style={{ fontSize: '0.7rem', marginTop: '5px' }}>
                  📅 {new Date(v.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ────────────────────────────────────────────────
// MAIN APP
// ────────────────────────────────────────────────
const App = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedChunks, setRecordedChunks] = useState([]);
  const [tempChunks, setTempChunks] = useState([]);
  const [videos, setVideos] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [recordingTime, setRecordingTime] = useState(0);
  const [showCamera, setShowCamera] = useState(false);
  const [askSave, setAskSave] = useState(false);
  const [cameras, setCameras] = useState([]);
  const [selectedCameraId, setSelectedCameraId] = useState(null);
  const [showCameraSelector, setShowCameraSelector] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [startButtonDisabled, setStartButtonDisabled] = useState(false);


  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const videoPreviewRef = useRef(null);
  const timerRef = useRef(null);

  const navigate = useNavigate();

  // ───Sync Offline Logs when App Starts ───
  useEffect(() => {
    const syncLogs = async () => {
      const queue = await localforage.getItem("error_queue");
      if (!queue || !Array.isArray(queue) || queue.length === 0) return;

      const remainingQueue = [];

      //Try to send the requests to the server one by one.
      for (const log of queue) {
        try {
          await axios.post(`/api/video/videos/log`, log);
          console.log("Synced offline log to CSV!");
        } catch (e) {
          // If server is STILL down, keep it in the list
          remainingQueue.push(log);
        }
      }

      //Update the list (remove the ones we successfully sent)
      await localforage.setItem("error_queue", remainingQueue);
    };

    syncLogs();
  }, []);

  useEffect(() => {
    fetchVideos();
  }, []);

  const fetchVideos = async () => {
    try {
      const res = await axios.get(`/api/video/videos`);

      setVideos(res.data);
    } catch (err) {
      console.log("Error loading videos");
    }
  };

  const showToast = (msg, duration = 5000) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), duration); // hide after duration
  };

  const getCameras = async () => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      stream.getTracks().forEach(track => track.stop());
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter((device) => device.kind === "videoinput");

      if (videoDevices.length === 0) {
        alert("No cameras found. Please check your device.");
        return;
      }

      setCameras(videoDevices);
      setShowCameraSelector(true);
    } catch (error) {
      console.error(error);
      alert("Permission denied. Please allow the camera.");
    }
  };

  const openCamera = async (deviceId) => {
    setShowCamera(true);
    setShowCameraSelector(false);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { deviceId: { exact: deviceId } },
        audio: true,
      });

      streamRef.current = stream;

      if (videoPreviewRef.current) {
        videoPreviewRef.current.srcObject = stream;
        await videoPreviewRef.current.play();
      }
    } catch (err) {
      alert("Cannot access selected camera");
      setShowCamera(false);
    }
  };

  const startRecording = async () => {
    showToast("Checking the availability of the server...", 4000);
    await new Promise(resolve => setTimeout(resolve, 4000));

    try {
      const res = await axios.get(`/api/video/server-status`);

      if (res.data.status === "available") {
        showToast("Server is available. Recording started.", 3000);

        if (!streamRef.current) return;

        setRecordingTime(0);
        timerRef.current = setInterval(() => {
          setRecordingTime(prev => prev + 1);
        }, 1000);

        const mediaRecorder = new MediaRecorder(streamRef.current, {
          mimeType: "video/webm;codecs=vp9",
        });

        setTempChunks([]);
        mediaRecorderRef.current = mediaRecorder;

        mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) {
            setTempChunks(prev => [...prev, e.data]);
          }
        };

        mediaRecorder.onstop = () => {
          clearInterval(timerRef.current);
          streamRef.current?.getTracks().forEach(t => t.stop());
          videoPreviewRef.current.srcObject = null;
          setAskSave(true);
        };

        mediaRecorder.start(1000);
        setIsRecording(true);

      } else {
        showToast("Server is busy. Try again in 30 seconds.", 3000);
        setStartButtonDisabled(true);

        setTimeout(() => {
          setStartButtonDisabled(false);
        }, 30000);
      }

    } catch (err) {
      console.error(err);
      showToast("Error connecting to server.", 3000);
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  const saveRecording = async () => {
    if (tempChunks.length === 0) return;
    if (!user) {
      showToast("Please login to save videos");
      return;
    }
    setUploadProgress(0);
    setUploading(true);

    const blob = new Blob(tempChunks, { type: "video/webm" });
    const videoId = `pending_${Date.now()}`;
    const duration = tempChunks.length;

    try {
      //Save locally first
      await localforage.setItem(videoId, {
        blob,
        duration,
        timestamp: new Date().toISOString(),
        userId: user.id
      });

      const formData = new FormData();
      formData.append("video", blob, "recording.webm");
      formData.append("duration", duration);

      //Send the file size so server
      formData.append("expectedSize", blob.size);
      formData.append("userId", user.id);

      //Attempt upload with 30 minute timeout
      const response = await axios.post(`/api/video/videos`, formData, {

        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 1800000,
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percentCompleted);
        }
      });

      // SUCCESS: Show server's success message
      const serverSuccessMsg = response.data.message || "Server: Recording saved successfully!";

      await localforage.removeItem(videoId);
      showToast(serverSuccessMsg + " Returning to main page...", 4000);

      setTempChunks([]);
      setAskSave(false);
      fetchVideos();

      setTimeout(() => {
        setShowCamera(false);
        navigate("/video-recorder");
        window.location.reload();
      }, 3000);

    } catch (err) {
      // ERROR: Extract the server's notification
      let errorMessage = "Connection failed! Video saved locally.";

      // Check if the server actually sent a response back (like 400 or 500)
      if (err.response && err.response.data && err.response.data.message) {
        //server sent: "Server did not receive the video"
        errorMessage = `Server Notification: ${err.response.data.message}`;
      } else if (err.request) {
        //if the internet is totally off
        errorMessage = "Network Error: Server could not be reached. Video saved locally.";

        //Save the failure log locally
        if (user && user.id) {
          const offlineLog = {
            userId: user.id,
            message: "Server Down / No Internet / CORS Error",
            timestamp: new Date().toISOString()
          };

          //special "error_queue" list in browser storage
          localforage.getItem("error_queue").then((queue) => {
            const newQueue = Array.isArray(queue) ? [...queue, offlineLog] : [offlineLog];
            localforage.setItem("error_queue", newQueue);
          });
        }
      }

      showToast(errorMessage + " Returning to main page...", 7000);
      setAskSave(false);

      setTimeout(() => {
        setShowCamera(false);
        navigate("/video-recorder");
        window.location.reload();
      }, 6000);

    } finally {
      setUploading(false);
    }
  };

  // ───TEST UPLOAD HANDLER ───
  const handleTestUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!user) {
      showToast("Please login to test uploads");
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append("video", file); // Must match backend field name
    formData.append("duration", 0); // Duration for files, backend will calculate or set 0
    formData.append("expectedSize", file.size); // Critical for "Packet Loss" test
    formData.append("userId", user.id);

    try {
      const response = await axios.post(`/api/video/videos`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (p) => {
          const percent = Math.round((p.loaded * 100) / p.total);
          setUploadProgress(percent);
        }
      });

      showToast(response.data.message || "Test Upload Success!");
      fetchVideos();

    } catch (err) {
      // ─── ERROR HANDLING (Mimics saveRecording) ───
      let errorMessage = "Upload failed";

      if (err.response && err.response.data && err.response.data.message) {
        // Validation Error (Corrupt, Too Large, etc.)
        errorMessage = `Server: ${err.response.data.message}`;
      }
      else if (err.request) {
        // Network Error (Server Down)
        errorMessage = "Network Error: Server could not be reached.";

        // Log "Server Down" for CSV
        if (user && user.id) {
          const offlineLog = {
            userId: user.id,
            message: "Server Down / No Internet / CORS Error",
            timestamp: new Date().toISOString()
          };
          localforage.getItem("error_queue").then((queue) => {
            const newQueue = Array.isArray(queue) ? [...queue, offlineLog] : [offlineLog];
            localforage.setItem("error_queue", newQueue);
          });
        }
      }
      else {
        errorMessage = err.message;
      }

      showToast(errorMessage, 5000);

    } finally {
      setUploading(false);
      event.target.value = null;
    }
  };

  const discardRecording = () => {
    setTempChunks([]);
    setAskSave(false);

    // Stop current recording and reset camera
    streamRef.current?.getTracks().forEach((t) => t.stop());
    videoPreviewRef.current.srcObject = null;
    mediaRecorderRef.current = null;
    setIsRecording(false);
    setShowCamera(true);

    showToast("Recording discarded", 6000);
    setTimeout(() => {
      showToast("Going back to main page...", 5000);

      setTimeout(() => {
        window.location.reload(); // refreshes page
      }, 3000);

    }, 3000);
  };

  const closeCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    setShowCamera(false);
    setIsRecording(false);
    setAskSave(false);
  };

  return (
    <div className="video-recorder-shell">
      {(toastMessage || uploading) && (
        <div className="toast-message">

          {uploading ? (
            <>
              <span className="spinner"></span>
              <div style={{ marginLeft: "10px" }}>
                {uploadProgress < 100
                  ? `${uploadProgress}% uploaded...`
                  : "Finalizing & Saving to Cloud... (Do not close)"}
              </div>
            </>
          ) : (
            /* STANDARD MESSAGE STATE */
            <>
              <div style={{ fontSize: "1.2rem" }}>🔔</div>
              <div>{toastMessage}</div>
            </>
          )}

        </div>
      )}


      {showCameraSelector && (
        <div className="camera-overlay fade-in">
          <div
            className="save-box slide-up"
            style={{
              position: "relative",
              transform: "none",
              top: "auto", left: "auto", margin: "auto",
              width: "90%",
              maxWidth: "400px",
              display: "flex", flexDirection: "column",
              padding: "40px",
              zIndex: 1002,
              maxHeight: "85vh", overflowY: "auto",
              backgroundColor: "var(--color-card-bg)"
            }}
          >
            <p style={{ margin: "0 0 15px 0", fontSize: "1.1rem", fontWeight: "bold", textAlign: "center" }}>
              Select Camera
            </p>

            {cameras.map((camera, index) => (
              <button
                key={camera.deviceId}
                className="btn btn-start"
                style={{
                  width: "100%",
                  whiteSpace: "normal",
                  wordBreak: "break-word",
                  height: "auto",
                  minHeight: "50px",
                  padding: "12px",
                  lineHeight: "1.4",
                  fontWeight: "600",
                  fontSize: "0.95rem",
                  textTransform: "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  border: "none",
                  outline: "none",
                  boxShadow: "none",
                  WebkitTapHighlightColor: "transparent",
                  margin: "12px 0",
                  position: "relative"
                }}
                onClick={() => openCamera(camera.deviceId)}
              >
                {camera.label
                  ? camera.label.replace(/\s*\(?[0-9a-fA-F]{4}\s*:\s*[0-9a-fA-F]{4}\)?/g, '').trim()
                  : `Camera ${index + 1}`}
              </button>
            ))}

            <button
              className="btn back-btn"
              style={{ width: "100%", marginTop: "15px", padding: "12px" }}
              onClick={() => setShowCameraSelector(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {showCamera && (
        <div className="camera-overlay fade-in">
          <button className="close-btn" onClick={closeCamera}>✖</button>

          <video
            ref={videoPreviewRef}
            muted
            autoPlay
            playsInline
            className="camera-full"
          />

          {isRecording && (
            <div className="recording-ui fade-in">
              <div className="dot"></div>
              <span>
                Recording… {String(recordingTime / 60 | 0).padStart(2, "0")}:
                {String(recordingTime % 60).padStart(2, "0")}
              </span>
            </div>
          )}

          {!isRecording && !askSave && (
            <button
              className="action-btn start-btn glow"
              onClick={startRecording}
              disabled={startButtonDisabled}  // ← add to disable button if server busy
            >
              Start Recording
            </button>
          )}


          {isRecording && (
            <button className="action-btn stop-btn" onClick={stopRecording}>
              Stop Recording
            </button>
          )}

          {askSave && (
            <div
              className="save-box"
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",

                /* --- RESPONSIVE SIZING --- */
                width: "90%",
                maxWidth: "320px",

                /* --- VISUALS --- */
                display: "flex",
                flexDirection: "column",
                gap: "15px",
                padding: "30px",
                zIndex: 2000, /* High z-index to sit on top of everything */
                backgroundColor: "var(--color-card-bg)",
                borderRadius: "12px",
                boxShadow: "0 10px 40px rgba(0,0,0,0.8)",
                border: "1px solid #333"
              }}
            >
              <p style={{ margin: "0 0 10px 0", fontSize: "1.3rem", fontWeight: "bold", textAlign: "center" }}>
                Save this video?
              </p>

              {/* YES BUTTON */}
              <button
                disabled={uploading}
                className="yes"
                onClick={saveRecording}
                style={{
                  width: "100%",
                  padding: "12px",
                  fontSize: "1rem",
                  fontWeight: "600",
                  borderRadius: "8px",
                  border: "none",
                  backgroundColor: "var(--color-accent-primary)",
                  color: "white",
                  cursor: uploading ? "wait" : "pointer",
                  opacity: uploading ? 0.7 : 1
                }}
              >
                {uploading ? "Saving..." : "Yes, Save it"}
              </button>

              {/* NO BUTTON */}
              <button
                disabled={uploading}
                className="no"
                onClick={discardRecording}
                style={{
                  width: "100%",
                  padding: "12px",
                  fontSize: "1rem",
                  fontWeight: "600",
                  borderRadius: "8px",
                  border: "1px solid #555",
                  backgroundColor: "transparent",
                  color: "#e0e0e0",
                  cursor: "pointer"
                }}
              >
                No, Discard
              </button>
            </div>
          )}
        </div>
      )}

      {/* ROUTES */}
      <Routes>
        {/* HOME PAGE */}
        <Route
          index
          element={
            <div className="app fade-in">

              {/* User Profile & Logout Section */}
              {user && (
                <div className="user-profile-section">
                  <span className="user-name">
                    👤 {user.firstName} {user.lastName || ""}
                  </span>
                  <button
                    className="logout-btn"
                    onClick={() => {
                      showToast("You logged out successfully", 4000);
                      localStorage.removeItem("user");
                      localStorage.removeItem("token");
                      setTimeout(() => {
                        navigate("/video-recorder");
                      }, 2500);
                    }}
                  >
                    Logout
                  </button>
                </div>
              )}

              {/*Login Button in Top Right*/}
              {!user && (
                <div className="login-btn-container">
                  <button
                    className="btn btn-start login-btn"
                    onClick={() => setIsAuthModalOpen(true)}
                  >
                    Login / Sign Up
                  </button>
                </div>
              )}

              {/* Background Video */}
              <video
                className="background-video"
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                poster="/bg-poster.png"
              >
                <source src="/bg.mp4" type="video/mp4" />
              </video>

              <p className="main-quote" style={{
                textAlign: 'center',
                fontSize: '2.0rem',
                color: '#fff',
                fontWeight: '300',
                marginBottom: '140px',
                textShadow: '2px 2px 8px rgba(0,0,0,0.7)'
              }}>
                In every crosswalk, your decisions shape your safety. Learn, predict, act.
              </p>

              <h1 className="main-title glow">Video Recorder</h1>

              <div style={{
                position: "absolute",
                top: "40px",
                left: "20px",
                fontSize: "12px",
                padding: "4px 8px"
              }}>
              </div>

              <div className="btn-grp slide-up">
                {/*Open Camera Button */}
                <button onClick={getCameras} className="btn btn-start">Open Camera</button>
                {/*Pending Uploads Button */}
                <button
                  onClick={() => {
                    if (!user) {
                      setIsAuthModalOpen(true);
                    } else {
                      navigate("pending");
                    }
                  }}
                  className="btn btn-fetch"
                  style={{ border: '1px solid var(--color-accent-secondary)' }}
                >
                  Pending Videos
                </button>

                {/*TEST UPLOAD BUTTON */}
                <input
                  type="file"
                  id="test-upload-input"
                  style={{ display: "none" }}
                  accept="*/*"
                  onChange={handleTestUpload}
                />
                <button
                  className="btn btn-fetch"
                  style={{ backgroundColor: '#444', border: '1px solid #666' }}
                  onClick={() => document.getElementById('test-upload-input').click()}
                >
                  Upload Files
                </button>
              </div>
            </div>

          }
        />

        {/* VIDEOS PAGE */}
        <Route
          path="videos" element={<VideosPage videos={videos} showToast={showToast} />}
        />
        <Route
          path="pending" element={<PendingVideosPage showToast={showToast} fetchVideos={fetchVideos} />}
        />
      </Routes>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={(userData) => setUser(userData)}
        showToast={showToast}
      />
    </div>
  );
};

export default App;
