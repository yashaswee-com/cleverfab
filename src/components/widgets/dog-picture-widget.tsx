import React, { useEffect, useState } from "react";
import Image from "next/image";
import { WidgetProps } from "@/types/clever-fab";

export const DogPictureWidget: React.FC<WidgetProps> = () => {
  const [imageUrl, setImageUrl] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    fetchDogPicture();
  }, []);

  const fetchDogPicture = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("https://dog.ceo/api/breeds/image/random");
      const data = await response.json();

      if (data.status === "success") {
        setImageUrl(data.message);
      } else {
        setError("Failed to fetch dog picture");
      }
    } catch (error_) {
      setError("Error fetching dog picture");
      console.error("Error fetching dog picture:", error_);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    fetchDogPicture();
  };

  if (loading) {
    return (
      <div className="widget-container p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <span className="ml-2 text-gray-600">Loading dog picture...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="widget-container p-4 bg-red-50 rounded-lg border border-red-200">
        <div className="text-red-600 mb-2">{error}</div>
        <button
          onClick={handleRefresh}
          className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="widget-container p-4 bg-gray-50 rounded-lg">
      <div className="text-center">
        <h3 className="text-lg font-semibold mb-3 text-gray-800">
          🐕 Random Dog Picture
        </h3>
        {imageUrl && (
          <div className="mb-3">
            <Image
              src={imageUrl}
              alt="A random dog"
              width={400}
              height={300}
              className="max-w-full h-auto rounded-lg shadow-md"
              style={{ maxHeight: "300px" }}
            />
          </div>
        )}
        <button
          onClick={handleRefresh}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
        >
          Get Another Dog
        </button>
      </div>
    </div>
  );
};
