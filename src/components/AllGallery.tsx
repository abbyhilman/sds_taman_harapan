import React, { useCallback, useEffect, useState } from "react";
import { ExternalLink, ImageOff, Play, RefreshCw } from "lucide-react";
import { supabase } from "../lib/supabase";
import { toast } from "../ui/toas";
import ImageLightbox from "../ui/ImageLightbox";
import VideoLightbox from "../ui/VideoLightbox";
import SocialMediaLightbox from "../ui/SocialMediaLightbox";
import { GalleryCardSkeleton } from "../ui/Skeleton";
import { SafeImage } from "../ui/SafeImage";
import {
  fetchSocialPostsFromApi,
} from "../utils/socialMedia";

interface PhotoItem {
  id: string;
  image_url: string;
  caption?: string;
  order_position: number;
  created_at: string;
  updated_at: string;
}

interface VideoItem {
  id: string;
  title?: string;
  description?: string;
  video_url: string;
  embed_url?: string;
  thumbnail_url: string;
  order_position: number;
  created_at: string;
  updated_at: string;
}

interface SocialMediaPost {
  id: string;
  platform: "instagram" | "tiktok";
  caption: string | null;
  mediaUrl: string;
  thumbnailUrl: string | null;
  mediaType: "image" | "video";
  permalink: string | null;
  likeCount: number;
  commentCount: number;
  viewCount: number;
  isFeatured: boolean;
  publishedAt: string;
  scrapedAt: string;
  tags: any[];
}

type GalleryItem =
  | { type: "photo"; id: string; order: number; createdAt: string; item: PhotoItem }
  | { type: "video"; id: string; order: number; createdAt: string; item: VideoItem }
  | { type: "social"; id: string; order: number; createdAt: string; item: SocialMediaPost };

const AllGallery: React.FC = () => {
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [socialPosts, setSocialPosts] = useState<SocialMediaPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<PhotoItem | VideoItem | null>(null);
  const [selectedSocialPost, setSelectedSocialPost] = useState<SocialMediaPost | null>(null);
  const [videoThumbnails, setVideoThumbnails] = useState<Record<string, string>>({});

  const getVideoThumbnail = (video: VideoItem) => {
    return video.thumbnail_url || videoThumbnails[video.id] || undefined;
  };

  const generateVideoThumbnail = (video: VideoItem) => {
    const videoElement = document.createElement("video");
    videoElement.src = video.video_url;
    videoElement.crossOrigin = "anonymous";
    videoElement.muted = true;
    videoElement.playsInline = true;

    videoElement.onloadeddata = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 320;
      canvas.height = 180;
      const context = canvas.getContext("2d");

      if (context) {
        videoElement.currentTime = 0.1;
        videoElement.onseeked = () => {
          context.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
          setVideoThumbnails((prev) => ({
            ...prev,
            [video.id]: canvas.toDataURL("image/jpeg"),
          }));
          videoElement.remove();
        };
      }
    };

    videoElement.onerror = () => {
      videoElement.remove();
    };

    videoElement.load();
  };

  const fetchGallery = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const [photosResult, videosResult] = await Promise.all([
        supabase.from("gallery_photos").select("*").order("order_position", { ascending: true }),
        supabase.from("gallery_videos").select("*").order("order_position", { ascending: true }),
      ]);

      if (photosResult.error) throw photosResult.error;
      if (videosResult.error) throw videosResult.error;

      setPhotos(photosResult.data || []);
      setVideos(videosResult.data || []);
      videosResult.data?.forEach((video) => generateVideoThumbnail(video));

      const socialItems = await fetchSocialPostsFromApi();
      setSocialPosts(socialItems);
    } catch (err) {
      const error = err as Error;
      setFetchError("Gagal memuat galeri. Silakan coba lagi.");
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGallery();
  }, [fetchGallery]);

  const galleryItems: GalleryItem[] = [
    ...photos.map((photo) => ({
      type: "photo" as const,
      id: photo.id,
      order: photo.order_position,
      createdAt: photo.created_at,
      item: photo,
    })),
    ...videos.map((video) => ({
      type: "video" as const,
      id: video.id,
      order: video.order_position,
      createdAt: video.created_at,
      item: video,
    })),
    ...socialPosts.map((post) => ({
      type: "social" as const,
      id: post.id,
      order: 999,
      createdAt: post.publishedAt || "",
      item: post,
    })),
  ].sort((a, b) => a.order - b.order || b.createdAt.localeCompare(a.createdAt));

  return (
    <section className="pt-28 pb-16 relative min-h-screen overflow-hidden">
      <img
        src="/images/bg_tamhar.png"
        alt="Background"
        className="w-full h-full object-cover opacity-90 absolute top-0 left-0 z-0"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 text-left pl-4">
          Semua Galeri
        </h2>
        <div className="flex items-center mb-8 pl-4">
          <span className="w-16 h-1 bg-orange-500 rounded-full"></span>
        </div>

        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <GalleryCardSkeleton key={i} />
            ))}
          </div>
        )}

        {!loading && fetchError && galleryItems.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl bg-white/95 p-10 text-center shadow-lg">
            <ImageOff className="h-12 w-12 text-red-400 mb-3" />
            <p className="text-gray-800 font-semibold mb-1">{fetchError}</p>
            <p className="text-sm text-gray-500 mb-5">Periksa koneksi internet Anda lalu coba muat ulang.</p>
            <button
              onClick={fetchGallery}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold rounded-full transition-colors"
            >
              <RefreshCw className="h-4 w-4" /> Coba Lagi
            </button>
          </div>
        )}

        {!loading && !fetchError && galleryItems.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl bg-white/95 p-12 text-center shadow-lg">
            <ImageOff className="h-12 w-12 text-slate-300 mb-4" />
            <p className="text-gray-600 text-lg">
              Tidak ada foto atau video yang tersedia saat ini.
            </p>
          </div>
        )}

        {!loading && galleryItems.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {galleryItems.map((galleryItem) => {
              if (galleryItem.type === "photo") {
                const photo = galleryItem.item;

                return (
                  <div
                    key={`photo-${photo.id}`}
                    className="relative group overflow-hidden rounded-lg shadow-md cursor-pointer bg-white"
                    onClick={() => setSelectedItem(photo)}
                  >
                    <SafeImage
                      src={photo.image_url}
                      alt={photo.caption || "Gallery photo"}
                      wrapperClassName="w-full h-64"
                      className="transition-transform duration-300 group-hover:scale-105"
                      fallbackText="Foto gagal dimuat"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-opacity duration-300" />
                    {photo.caption && (
                      <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white p-2 text-sm">
                        {photo.caption}
                      </div>
                    )}
                  </div>
                );
              }

              if (galleryItem.type === "video") {
                const video = galleryItem.item;

                return (
                  <div
                    key={`video-${video.id}`}
                    className="relative group overflow-hidden rounded-lg shadow-md cursor-pointer bg-slate-900"
                    onClick={() => setSelectedItem(video)}
                  >
                    <video
                      src={video.video_url}
                      poster={getVideoThumbnail(video)}
                      preload="metadata"
                      className="w-full h-64 object-cover transition-transform duration-300 group-hover:scale-105"
                      muted
                      loop
                      playsInline
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/35 transition-colors duration-300" />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-black/55 backdrop-blur-sm transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none">
                        <Play className="h-7 w-7 text-white ml-0.5" fill="currentColor" aria-hidden="true" />
                      </div>
                    </div>
                    {video.title && (
                      <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white p-2 text-sm">
                        {video.title}
                      </div>
                    )}
                  </div>
                );
              }

              const post = galleryItem.item;
              // For videos, always use thumbnailUrl (mediaUrl is .mov which can't display in <img>)
              const thumbnailSrc = post.thumbnailUrl || (post.mediaType !== "video" ? post.mediaUrl : "");

              return (
                <div
                  key={`social-${post.id}`}
                  className="relative group overflow-hidden rounded-lg shadow-md cursor-pointer bg-white"
                  onClick={() => setSelectedSocialPost(post)}
                >
                  <div className="relative h-64 overflow-hidden bg-gradient-to-br from-pink-50 to-purple-50">
                    <SafeImage
                      src={thumbnailSrc}
                      fallbackSrc={
                        post.platform === "tiktok"
                          ? "/images/tiktok-school-cover.png"
                          : "/images/instagram-school-cover.png"
                      }
                      alt={post.caption || "Social media post"}
                      wrapperClassName="w-full h-full"
                      className="transition-transform duration-300 group-hover:scale-105"
                      fallbackIcon={
                        post.mediaType === "video" ? (
                          <Play className="h-12 w-12 text-slate-400" fill="currentColor" />
                        ) : undefined
                      }
                      loading="lazy"
                    />
                    <div className="absolute top-4 left-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium text-white ${
                          post.platform === "instagram" ? "bg-pink-500" : "bg-gray-800"
                        }`}
                      >
                        {post.platform === "instagram" ? "Instagram" : "TikTok"}
                      </span>
                    </div>
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium text-gray-900 flex items-center gap-2">
                        {post.mediaType === "video" ? "Play Video" : "Lihat Postingan"}
                        <ExternalLink className="h-4 w-4" />
                      </span>
                    </div>
                    {/* Play icon for video */}
                    {post.mediaType === "video" && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-black/50 backdrop-blur-sm">
                          <svg className="h-7 w-7 text-white ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        </div>
                      </div>
                    )}
                  </div>
                  {post.caption && (
                    <div className="p-3">
                      <p className="text-gray-600 text-sm line-clamp-2">{post.caption}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {selectedItem && "image_url" in selectedItem && (
        <ImageLightbox
          src={selectedItem.image_url}
          alt={selectedItem.caption || "Galeri"}
          caption={selectedItem.caption}
          onClose={() => setSelectedItem(null)}
        />
      )}
      {selectedItem && "video_url" in selectedItem && (
        <VideoLightbox
          src={selectedItem.video_url}
          title={selectedItem.title || "Video Galeri"}
          poster={getVideoThumbnail(selectedItem)}
          onClose={() => setSelectedItem(null)}
        />
      )}
      {selectedSocialPost && (
        <SocialMediaLightbox
          source={selectedSocialPost.platform}
          mediaUrl={selectedSocialPost.mediaUrl}
          thumbnailUrl={selectedSocialPost.thumbnailUrl}
          mediaType={selectedSocialPost.mediaType}
          caption={selectedSocialPost.caption || undefined}
          permalink={selectedSocialPost.permalink || undefined}
          onClose={() => setSelectedSocialPost(null)}
        />
      )}
    </section>
  );
};

export default AllGallery;
