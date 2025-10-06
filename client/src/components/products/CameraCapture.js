import React, { useState, useRef, useEffect } from 'react';
import { FiCamera, FiX, FiRotateCcw, FiCheck, FiLoader } from 'react-icons/fi';
import LoadingSpinner from './LoadingSpinner';

const CameraCapture = ({ onImageCapture, isLoading = false }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const [isStreaming, setIsStreaming] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [facingMode, setFacingMode] = useState('environment'); // 'user' for front, 'environment' for back
  const [error, setError] = useState('');

  // Start camera stream
  const startCamera = async () => {
    try {
      setError('');
      const constraints = {
        video: {
          facingMode: facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsStreaming(true);
      }
    } catch (err) {
      console.error('Camera access error:', err);
      setError('Unable to access camera. Please check permissions and try again.');
    }
  };

  // Stop camera stream
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsStreaming(false);
  };

  // Capture image from video stream
  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0);

      const imageDataUrl = canvas.toDataURL('image/jpeg', 0.8);
      setCapturedImage(imageDataUrl);
      stopCamera();
    }
  };

  // Retake photo
  const retakePhoto = () => {
    setCapturedImage(null);
    startCamera();
  };

  // Confirm captured image
  const confirmImage = () => {
    if (capturedImage && onImageCapture) {
      onImageCapture(capturedImage);
    }
  };

  // Switch camera (front/back)
  const switchCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
    stopCamera();
    setTimeout(startCamera, 100);
  };

  // Cleanup on component unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  if (capturedImage) {
    return (
      <div className="space-y-4">
        <div className="relative">
          <img
            src={capturedImage}
            alt="Captured"
            className="w-full max-w-md mx-auto rounded-lg border-2 border-gray-300 dark:border-gray-600"
          />
        </div>

        <div className="flex justify-center space-x-4">
          <button
            onClick={retakePhoto}
            disabled={isLoading}
            className="flex items-center px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-md transition-colors disabled:opacity-50"
          >
            <FiRotateCcw className="mr-2 h-4 w-4" />
            Retake
          </button>

          <button
            onClick={confirmImage}
            disabled={isLoading}
            className="flex items-center px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-md transition-colors disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <LoadingSpinner size="sm" color="white" className="mr-2" />
                Processing...
              </>
            ) : (
              <>
                <FiCheck className="mr-2 h-4 w-4" />
                Use This Image
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Camera Error */}
      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
          <div className="flex items-center">
            <FiX className="h-5 w-5 text-red-600 dark:text-red-400 mr-2" />
            <span className="text-sm text-red-700 dark:text-red-300">{error}</span>
          </div>
        </div>
      )}

      {/* Camera Stream */}
      <div className="relative">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`w-full max-w-md mx-auto rounded-lg border-2 ${
            isStreaming
              ? 'border-green-500 dark:border-green-400'
              : 'border-gray-300 dark:border-gray-600'
          }`}
          style={{ display: isStreaming ? 'block' : 'none' }}
        />

        {/* Camera placeholder when not streaming */}
        {!isStreaming && !error && (
          <div className="w-full max-w-md mx-auto h-64 bg-gray-100 dark:bg-gray-800 rounded-lg border-2 border-gray-300 dark:border-gray-600 flex items-center justify-center">
            <div className="text-center">
              <FiCamera className="h-12 w-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500 dark:text-gray-400">Camera preview will appear here</p>
            </div>
          </div>
        )}
      </div>

      {/* Hidden canvas for capturing */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Camera Controls */}
      {isStreaming && (
        <div className="flex justify-center space-x-4">
          <button
            onClick={switchCamera}
            className="flex items-center px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-md transition-colors"
            title="Switch Camera"
          >
            <FiRotateCcw className="h-4 w-4" />
          </button>

          <button
            onClick={captureImage}
            className="flex items-center px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-full transition-colors shadow-lg"
            title="Capture Photo"
          >
            <FiCamera className="h-5 w-5" />
          </button>

          <button
            onClick={stopCamera}
            className="flex items-center px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-md transition-colors"
          >
            <FiX className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Start Camera Button */}
      {!isStreaming && !error && (
        <div className="text-center">
          <button
            onClick={startCamera}
            className="inline-flex items-center px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-md transition-colors shadow-lg"
          >
            <FiCamera className="mr-2 h-5 w-5" />
            Open Camera
          </button>
        </div>
      )}

      {/* Camera Permissions Info */}
      {!isStreaming && !error && (
        <div className="text-center text-sm text-gray-500 dark:text-gray-400">
          <p>📷 Camera access is required to capture photos</p>
          <p className="mt-1">Make sure to allow camera permissions when prompted</p>
        </div>
      )}
    </div>
  );
};

export default CameraCapture;
