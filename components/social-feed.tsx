"use client";

import { useState, useEffect, useCallback } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Heart,
  MessageCircle,
  Share2,
  ImageIcon,
  Smile,
  MapPin,
  CheckCircle,
  UserPlus,
  UserCheck,
  MoreHorizontal,
  Bookmark,
  Flag,
  UserX,
  Loader2,
  Trash2,
  Upload,
  Link,
  X,
  Reply,
  ChevronDown,
  ChevronUp,
  Play,
  Video,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/components/auth-provider";
import { useConnections } from "@/components/connection-provider";
import { MentionInput } from "@/components/mention-input";
import {
  getPostsFeed,
  getPublicFeed,
  createPost,
  likePost,
  unlikePost,
  getPostLikers,
  getPostComments,
  addComment,
  addReply,
  deletePost,
  uploadImage,
} from "@/lib/api-service";
import { getToken } from "@/lib/auth-service";
import type { Post, Comment, PostLiker } from "@/lib/types";
import { toast } from "sonner";

// Common emojis for the picker
const EMOJI_LIST = [
  "😀",
  "😃",
  "😄",
  "😁",
  "😅",
  "😂",
  "🤣",
  "😊",
  "😇",
  "🙂",
  "😉",
  "😍",
  "🥰",
  "😘",
  "😋",
  "😎",
  "🤩",
  "🥳",
  "😏",
  "😌",
  "👍",
  "👎",
  "👏",
  "🙌",
  "🤝",
  "❤️",
  "🧡",
  "💛",
  "💚",
  "💙",
  "🎉",
  "🎊",
  "✨",
  "🔥",
  "💯",
  "✅",
  "⭐",
  "🌟",
  "💪",
  "🙏",
];

// Sample data for posts (used as fallback when API is not available)
const mockPosts = [
  {
    id: "1",
    author: {
      id: "1",
      name: "Mumbai Municipal Corporation",
      email: "mmc@gov.in",
      avatar: "/placeholder.svg?height=40&width=40",
      isVerified: true,
      role: "official" as const,
      createdAt: new Date().toISOString(),
    },
    content:
      "Road repair work will be carried out on Western Express Highway from Andheri to Borivali on June 15-16. Please plan your travel accordingly.",
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    likes: 245,
    comments: 32,
    shares: 78,
    authorId: "1",
  },
  {
    id: "2",
    author: {
      id: "2",
      name: "Ravi Kumar",
      email: "ravi@example.com",
      avatar: "/placeholder.svg?height=40&width=40",
      isVerified: false,
      role: "citizen" as const,
      createdAt: new Date().toISOString(),
    },
    content:
      "The new digital literacy program at our community center is amazing! Already learned how to access government services online. Thanks @DigitalIndiaOfficial for the initiative!",
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    likes: 89,
    comments: 14,
    shares: 5,
    authorId: "2",
  },
  {
    id: "3",
    author: {
      id: "3",
      name: "Digital India",
      email: "digital@gov.in",
      avatar: "/placeholder.svg?height=40&width=40",
      isVerified: true,
      role: "agent" as const,
      createdAt: new Date().toISOString(),
    },
    content:
      "Exciting news! Just helped a wonderful family find their dream home in the suburbs. There's nothing better than seeing happy homeowners. #RealEstate #DreamHome",
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    likes: 1245,
    comments: 132,
    shares: 478,
    image: "/placeholder.svg?height=300&width=500",
    authorId: "3",
  },
  {
    id: "4",
    author: {
      id: "4",
      name: "Priya Sharma",
      email: "priya@example.com",
      avatar: "/placeholder.svg?height=40&width=40",
      isVerified: false,
      role: "member" as const,
      createdAt: new Date().toISOString(),
    },
    content:
      "Just closed on my first home using the More & More Network app. So convenient! The agent was amazing and made the process seamless. #RealEstate #NewHome",
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    likes: 156,
    comments: 23,
    shares: 12,
    authorId: "4",
  },
  {
    id: "5",
    author: {
      id: "5",
      name: "Ministry of Health",
      email: "health@gov.in",
      avatar: "/placeholder.svg?height=40&width=40",
      isVerified: true,
      role: "agent" as const,
      createdAt: new Date().toISOString(),
    },
    content:
      "Market update: Inventory is at historic lows in the downtown area. If you're thinking of selling, now is a great time! Contact me for a free market analysis. #RealEstateMarket",
    createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    likes: 892,
    comments: 145,
    shares: 367,
    image: "/placeholder.svg?height=300&width=500",
    authorId: "5",
  },
];

// Helper function to format relative time
function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 60) return `${diffMins} minutes ago`;
  if (diffHours < 24) return `${diffHours} hours ago`;
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString();
}

export default function SocialFeed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [pendingNewPosts, setPendingNewPosts] = useState<Post[]>([]);
  const [isAtTop, setIsAtTop] = useState(true);
  const [showBadge, setShowBadge] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMorePosts, setHasMorePosts] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [postContent, setPostContent] = useState("");
  const [postImages, setPostImages] = useState<string[]>([]);
  const [postVideoUrl, setPostVideoUrl] = useState("");
  const [showVideoInput, setShowVideoInput] = useState(false);
  const [postLocation, setPostLocation] = useState("");
  const [showImageModal, setShowImageModal] = useState(false);
  const [imageModalTab, setImageModalTab] = useState<"upload" | "url">(
    "upload"
  );
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [dragActive, setDragActive] = useState(false);
  const [showLocationInput, setShowLocationInput] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const { user, isLoggedIn } = useAuth();
  const { connectedUserIds } = useConnections();

  const MAX_IMAGES = 10;

  const fetchPosts = useCallback(
    async (isInitialLoad = false) => {
      if (isInitialLoad) {
        setIsLoading(true);
      }
      setError(null);

      try {
        const token = getToken();
        let response: { posts: Post[]; pagination: any };

        if (token) {
          // Authenticated user - fetch private feed
          response = await getPostsFeed(token, 1, 20);
        } else {
          // Non-authenticated user - fetch public feed
          response = await getPublicFeed(1, 20);
        }

        const fetchedPosts = response.posts;
        setHasMorePosts(response.pagination.page < response.pagination.totalPages);

        if (isInitialLoad) {
          setPosts(fetchedPosts);
          setCurrentPage(1);
        } else {
          // Background refresh - find new posts
          const existingIds = new Set([
            ...posts.map((p) => p.id),
            ...pendingNewPosts.map((p) => p.id),
          ]);
          const newPosts = fetchedPosts.filter((p) => !existingIds.has(p.id));

          if (newPosts.length > 0) {
            // Check for connection posts and show notification
            const connectionPosts = newPosts.filter((p) =>
              connectedUserIds.has(p.authorId)
            );

            if (connectionPosts.length > 0) {
              const connectionNotif =
                connectionPosts.length === 1
                  ? `${connectionPosts[0].author.name} posted`
                  : `${connectionPosts.length} of your connections posted`;
              toast.info(connectionNotif, {
                duration: 4000,
              });
            }

            if (isAtTop) {
              // User at top - add new posts immediately
              setPosts((prev) => [...newPosts, ...prev]);
            } else {
              // User scrolled down - store as pending
              setPendingNewPosts((prev) => {
                const pendingIds = new Set(prev.map((p) => p.id));
                const uniqueNewPosts = newPosts.filter(
                  (p) => !pendingIds.has(p.id)
                );
                return [...uniqueNewPosts, ...prev];
              });
            }
          }
        }
      } catch (err) {
        console.error("Failed to fetch posts:", err);
        if (isInitialLoad) {
          // Fall back to mock data on error
          setPosts(mockPosts);
          setError("Unable to load live feed. Showing sample posts.");
        }
      } finally {
        if (isInitialLoad) {
          setIsLoading(false);
        }
      }
    },
    [posts, pendingNewPosts, isAtTop]
  );

  // Initial load
  useEffect(() => {
    fetchPosts(true);
  }, []);

  // Auto-refresh posts every 30 seconds (background updates)
  useEffect(() => {
    const intervalId = setInterval(() => {
      fetchPosts(false);
    }, 30000);

    return () => clearInterval(intervalId);
  }, [fetchPosts]);

  // Load more posts function for infinite scroll
  const loadMorePosts = useCallback(async () => {
    if (isLoadingMore || !hasMorePosts) return;

    setIsLoadingMore(true);
    try {
      const token = getToken();
      const nextPage = currentPage + 1;
      let response: { posts: Post[]; pagination: any };

      if (token) {
        response = await getPostsFeed(token, nextPage, 20);
      } else {
        response = await getPublicFeed(nextPage, 20);
      }

      const newPosts = response.posts;
      setPosts((prev) => [...prev, ...newPosts]);
      setCurrentPage(nextPage);
      setHasMorePosts(response.pagination.page < response.pagination.totalPages);
    } catch (err) {
      console.error("Failed to load more posts:", err);
      toast.error("Failed to load more posts");
    } finally {
      setIsLoadingMore(false);
    }
  }, [currentPage, isLoadingMore, hasMorePosts]);

  // Track scroll position to detect if user is at top or near bottom
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop =
        window.pageYOffset || document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight;
      const clientHeight = document.documentElement.clientHeight;
      
      const isNearTop = scrollTop < 100; // Consider "at top" if within 100px
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 200; // Within 200px of bottom

      // Handle top scroll for pending posts
      if (isNearTop && !isAtTop) {
        setIsAtTop(true);
        // Load pending posts when user scrolls back to top
        if (pendingNewPosts.length > 0) {
          setPosts((prev) => [...pendingNewPosts, ...prev]);
          setPendingNewPosts([]);

          // Show badge for 5 seconds then hide
          setShowBadge(true);
          setTimeout(() => {
            setShowBadge(false);
          }, 5000);
        }
      } else if (!isNearTop && isAtTop) {
        setIsAtTop(false);
      }

      // Handle bottom scroll for infinite scroll
      if (isNearBottom && hasMorePosts && !isLoadingMore) {
        loadMorePosts();
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isAtTop, pendingNewPosts, hasMorePosts, isLoadingMore, loadMorePosts]);

  const handleCreatePost = async () => {
    if (!postContent.trim()) return;

    if (!isLoggedIn) {
      toast.error("Please login to create a post");
      return;
    }

    setIsPosting(true);
    try {
      const token = getToken();
      if (token) {
        const options: {
          images?: string[];
          videoUrl?: string;
          location?: string;
        } = {};
        if (postImages.length > 0) options.images = postImages;
        if (postVideoUrl.trim()) options.videoUrl = postVideoUrl.trim();
        if (postLocation.trim()) options.location = postLocation.trim();

        const newPost = await createPost(
          postContent,
          token,
          Object.keys(options).length > 0 ? options : undefined
        );
        setPosts([newPost, ...posts]);
        setPostContent("");
        setPostImages([]);
        setPostVideoUrl("");
        setPostLocation("");
        setShowImageModal(false);
        setShowVideoInput(false);
        setShowLocationInput(false);
        toast.success("Post created successfully!");
      }
    } catch (err) {
      console.error("Failed to create post:", err);
      toast.error("Failed to create post. Please try again.");
    } finally {
      setIsPosting(false);
    }
  };

  const handleEmojiSelect = (emoji: string) => {
    setPostContent((prev) => prev + emoji);
  };

  const handleDeletePost = (postId: string) => {
    setPosts(posts.filter((post) => post.id !== postId));
  };

  // Image upload handlers - supports multiple files
  const handleFileUpload = async (files: FileList | File[]) => {
    if (!files || files.length === 0) return;

    const fileArray = Array.from(files);
    const remainingSlots = MAX_IMAGES - postImages.length;

    if (remainingSlots <= 0) {
      toast.error(`Maximum ${MAX_IMAGES} images allowed per post`);
      return;
    }

    const filesToUpload = fileArray.slice(0, remainingSlots);

    if (fileArray.length > remainingSlots) {
      toast.warning(`Only ${remainingSlots} more image(s) can be added`);
    }

    // Validate all files
    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/gif",
      "image/webp",
    ];

    const validFiles = filesToUpload.filter((file) => {
      if (!allowedTypes.includes(file.type)) {
        toast.error(`${file.name}: Invalid file type`);
        return false;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`${file.name}: File too large (max 10MB)`);
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const token = getToken();
      if (!token) {
        toast.error("Please login to upload images");
        return;
      }

      const uploadedUrls: string[] = [];

      for (let i = 0; i < validFiles.length; i++) {
        const file = validFiles[i];
        setUploadProgress(Math.round((i / validFiles.length) * 100));

        try {
          const response = await uploadImage(file, token);
          uploadedUrls.push(response.url);
        } catch (err) {
          console.error(`Failed to upload ${file.name}:`, err);
          toast.error(`Failed to upload ${file.name}`);
        }
      }

      if (uploadedUrls.length > 0) {
        setPostImages((prev) => [...prev, ...uploadedUrls]);
        toast.success(`${uploadedUrls.length} image(s) uploaded successfully!`);
      }

      if (uploadedUrls.length === validFiles.length) {
        setShowImageModal(false);
      }
    } catch (err) {
      console.error("Failed to upload images:", err);
      toast.error(
        err instanceof Error ? err.message : "Failed to upload images"
      );
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileUpload(e.target.files);
    }
  };

  const handleUrlSubmit = () => {
    if (imageUrlInput.trim()) {
      if (postImages.length >= MAX_IMAGES) {
        toast.error(`Maximum ${MAX_IMAGES} images allowed per post`);
        return;
      }
      setPostImages((prev) => [...prev, imageUrlInput.trim()]);
      setImageUrlInput("");
      setShowImageModal(false);
      toast.success("Image URL added!");
    }
  };

  const removeImage = (index: number) => {
    setPostImages((prev) => prev.filter((_, i) => i !== index));
  };

  // Loading skeleton
  if (isLoading) {
    return (
      <div className="space-y-4">
        <Card className="border-purple-100 dark:border-gray-800 shadow-md">
          <CardContent className="pt-4">
            <div className="flex gap-3">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-20 w-full" />
                <div className="flex justify-between">
                  <Skeleton className="h-8 w-24" />
                  <Skeleton className="h-8 w-16" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        {[1, 2, 3].map((i) => (
          <Card
            key={i}
            className="border-purple-100 dark:border-gray-800 shadow-sm"
          >
            <CardHeader className="pb-2">
              <div className="flex items-start gap-3">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="py-2">
              <Skeleton className="h-16 w-full" />
            </CardContent>
            <CardFooter className="pt-0 pb-2">
              <div className="flex justify-between w-full">
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-8 w-16" />
              </div>
            </CardFooter>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Image Upload Modal */}
      <Dialog open={showImageModal} onOpenChange={setShowImageModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              Add Photos ({postImages.length}/{MAX_IMAGES})
            </DialogTitle>
          </DialogHeader>

          {/* Tabs */}
          <div className="flex border-b border-gray-200 dark:border-gray-700">
            <button
              className={`flex-1 py-2 px-4 text-sm font-medium ${
                imageModalTab === "upload"
                  ? "border-b-2 border-purple-500 text-purple-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
              onClick={() => setImageModalTab("upload")}
            >
              <Upload className="h-4 w-4 inline mr-2" />
              Upload
            </button>
            <button
              className={`flex-1 py-2 px-4 text-sm font-medium ${
                imageModalTab === "url"
                  ? "border-b-2 border-purple-500 text-purple-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
              onClick={() => setImageModalTab("url")}
            >
              <Link className="h-4 w-4 inline mr-2" />
              URL
            </button>
          </div>

          {/* Upload Tab */}
          {imageModalTab === "upload" && (
            <div className="space-y-4">
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  dragActive
                    ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20"
                    : "border-gray-300 dark:border-gray-600 hover:border-purple-400"
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                {isUploading ? (
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
                    <p className="text-sm text-gray-500">
                      Uploading... {uploadProgress}%
                    </p>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                      <div
                        className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    <Upload className="h-10 w-10 mx-auto text-gray-400 mb-3" />
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      Drag and drop images here, or
                    </p>
                    <label className="cursor-pointer">
                      <span className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 text-sm">
                        Browse Files
                      </span>
                      <input
                        type="file"
                        className="hidden"
                        accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                        multiple
                        onChange={handleFileSelect}
                      />
                    </label>
                    <p className="text-xs text-gray-400 mt-3">
                      JPEG, PNG, GIF, WebP • Max 10MB each • Up to{" "}
                      {MAX_IMAGES - postImages.length} more
                    </p>
                  </>
                )}
              </div>
            </div>
          )}

          {/* URL Tab */}
          {imageModalTab === "url" && (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Image URL
                </label>
                <Input
                  placeholder="https://example.com/image.jpg"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  className="mt-1"
                />
              </div>
              <Button
                onClick={handleUrlSubmit}
                disabled={!imageUrlInput.trim()}
                className="w-full bg-purple-600 hover:bg-purple-700"
              >
                Add Image
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Error banner */}
      {error && (
        <div className="p-3 text-sm text-amber-600 bg-amber-50 rounded-md border border-amber-200">
          {error}
        </div>
      )}

      {/* Post creation card - only show when logged in */}
      {isLoggedIn ? (
        <Card className="border-purple-100 dark:border-gray-800 shadow-md">
          <CardContent className="pt-4">
            <div className="flex gap-3">
              <Avatar>
                <AvatarImage
                  src={user?.avatar || "/placeholder.svg?height=40&width=40"}
                  alt="User"
                />
                <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                  {user?.name?.[0] || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <MentionInput
                  variant="textarea"
                  placeholder="Share updates or ask a question... (use @ to mention)"
                  className="border-purple-200 dark:border-gray-700 focus-visible:ring-purple-400"
                  value={postContent}
                  onChange={setPostContent}
                  disabled={isPosting}
                  rows={3}
                />

                {/* Multiple images preview */}
                {postImages.length > 0 && (
                  <div
                    className="mt-2 grid gap-2"
                    style={{
                      gridTemplateColumns:
                        postImages.length === 1
                          ? "1fr"
                          : postImages.length === 2
                          ? "repeat(2, 1fr)"
                          : postImages.length === 3
                          ? "repeat(3, 1fr)"
                          : "repeat(2, 1fr)",
                    }}
                  >
                    {postImages.slice(0, 4).map((img, index) => (
                      <div
                        key={index}
                        className={`relative rounded-lg overflow-hidden border border-purple-200 dark:border-gray-700 ${
                          postImages.length === 3 && index === 0
                            ? "col-span-3"
                            : ""
                        } ${postImages.length >= 4 && index >= 2 ? "" : ""}`}
                      >
                        <img
                          src={img}
                          alt={`Preview ${index + 1}`}
                          className={`w-full object-cover ${
                            postImages.length === 1 ? "h-48" : "h-32"
                          }`}
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              "/placeholder.svg";
                          }}
                        />
                        {/* Show remaining count overlay on 4th image */}
                        {index === 3 && postImages.length > 4 && (
                          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                            <span className="text-white text-2xl font-bold">
                              +{postImages.length - 4}
                            </span>
                          </div>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeImage(index)}
                          className="absolute top-1 right-1 h-6 w-6 bg-black/50 hover:bg-black/70 text-white rounded-full"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Video URL input */}
                {showVideoInput && (
                  <div className="flex gap-2 mt-2">
                    <Input
                      placeholder="Paste YouTube or Vimeo URL..."
                      value={postVideoUrl}
                      onChange={(e) => setPostVideoUrl(e.target.value)}
                      className="flex-1 border-purple-200 dark:border-gray-700"
                      disabled={!isLoggedIn || isPosting}
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setShowVideoInput(false);
                        setPostVideoUrl("");
                      }}
                      className="text-gray-500"
                    >
                      ✕
                    </Button>
                  </div>
                )}

                {/* Video preview */}
                {postVideoUrl && (
                  <div className="mt-2">
                    <VideoEmbed url={postVideoUrl} preview />
                  </div>
                )}

                {/* Location input */}
                {showLocationInput && (
                  <div className="flex gap-2 mt-2">
                    <Input
                      placeholder="Enter your location..."
                      value={postLocation}
                      onChange={(e) => setPostLocation(e.target.value)}
                      className="flex-1 border-purple-200 dark:border-gray-700"
                      disabled={!isLoggedIn || isPosting}
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setShowLocationInput(false);
                        setPostLocation("");
                      }}
                      className="text-gray-500"
                    >
                      ✕
                    </Button>
                  </div>
                )}

                {/* Preview badges */}
                {(postImages.length > 0 || postVideoUrl || postLocation) && (
                  <div className="flex gap-2 mt-2 flex-wrap">
                    {postImages.length > 0 && (
                      <Badge variant="secondary" className="text-xs">
                        <ImageIcon className="h-3 w-3 mr-1" />
                        {postImages.length} image
                        {postImages.length > 1 ? "s" : ""} attached
                      </Badge>
                    )}
                    {postVideoUrl && (
                      <Badge variant="secondary" className="text-xs">
                        <Play className="h-3 w-3 mr-1" />
                        Video attached
                      </Badge>
                    )}
                    {postLocation && (
                      <Badge variant="secondary" className="text-xs">
                        <MapPin className="h-3 w-3 mr-1" />
                        {postLocation}
                      </Badge>
                    )}
                  </div>
                )}

                <div className="flex justify-between items-center mt-3">
                  <div className="flex gap-2">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className={`text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/30 ${
                              postImages.length > 0
                                ? "bg-purple-100 dark:bg-purple-900/30"
                                : ""
                            }`}
                            disabled={
                              !isLoggedIn || postImages.length >= MAX_IMAGES
                            }
                            onClick={() => setShowImageModal(true)}
                          >
                            <ImageIcon className="h-4 w-4 mr-1" />
                            <span className="text-xs">
                              {postImages.length > 0
                                ? `Photos (${postImages.length})`
                                : "Photo"}
                            </span>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          {postImages.length >= MAX_IMAGES
                            ? `Maximum ${MAX_IMAGES} images reached`
                            : `Add photos (${postImages.length}/${MAX_IMAGES})`}
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>

                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/30"
                          disabled={!isLoggedIn}
                        >
                          <Smile className="h-4 w-4 mr-1" />
                          <span className="text-xs">Emoji</span>
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-64 p-2" align="start">
                        <div className="grid grid-cols-8 gap-1">
                          {EMOJI_LIST.map((emoji, index) => (
                            <button
                              key={index}
                              className="p-1 hover:bg-purple-100 dark:hover:bg-purple-900/30 rounded text-lg"
                              onClick={() => handleEmojiSelect(emoji)}
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>
                      </PopoverContent>
                    </Popover>

                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className={`text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/30 ${
                              showLocationInput
                                ? "bg-purple-100 dark:bg-purple-900/30"
                                : ""
                            }`}
                            disabled={!isLoggedIn}
                            onClick={() =>
                              setShowLocationInput(!showLocationInput)
                            }
                          >
                            <MapPin className="h-4 w-4 mr-1" />
                            <span className="text-xs">Location</span>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Add your location</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>

                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className={`text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/30 ${
                              showVideoInput || postVideoUrl
                                ? "bg-purple-100 dark:bg-purple-900/30"
                                : ""
                            }`}
                            disabled={!isLoggedIn}
                            onClick={() => setShowVideoInput(!showVideoInput)}
                          >
                            <Video className="h-4 w-4 mr-1" />
                            <span className="text-xs">Video</span>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          Add YouTube or Vimeo video
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <Button
                    size="sm"
                    disabled={!postContent.trim() || !isLoggedIn || isPosting}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                    onClick={handleCreatePost}
                  >
                    {isPosting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Posting...
                      </>
                    ) : (
                      "Post"
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        /* Login prompt for non-logged-in users */
        <Card className="border-purple-100 dark:border-gray-800 shadow-md">
          <CardContent className="py-6">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Join the conversation
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Login to share updates, like posts, and connect with others.
              </p>
              <Button
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                onClick={() => (window.location.href = "/login")}
              >
                Login to Post
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Feed tabs */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid grid-cols-3 mb-4 bg-purple-100 dark:bg-gray-800 p-1">
          <TabsTrigger
            value="all"
            className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-900 data-[state=active]:text-purple-700 dark:data-[state=active]:text-purple-400"
          >
            All
            {showBadge && pendingNewPosts.length > 0 && (
              <Badge className="ml-2 bg-blue-500 text-white text-xs px-1.5 py-0">
                {pendingNewPosts.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger
            value="agent"
            className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-900 data-[state=active]:text-purple-700 dark:data-[state=active]:text-purple-400"
          >
            Real Estate Agent
            {showBadge &&
              (() => {
                const agentCount = pendingNewPosts.filter(
                  (p) => p.author.role === "agent"
                ).length;
                return agentCount > 0 ? (
                  <Badge className="ml-2 bg-blue-500 text-white text-xs px-1.5 py-0">
                    {agentCount}
                  </Badge>
                ) : null;
              })()}
          </TabsTrigger>
          <TabsTrigger
            value="community"
            className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-900 data-[state=active]:text-purple-700 dark:data-[state=active]:text-purple-400"
          >
            Community
            {showBadge &&
              (() => {
                const memberCount = pendingNewPosts.filter(
                  (p) => p.author.role === "member"
                ).length;
                return memberCount > 0 ? (
                  <Badge className="ml-2 bg-blue-500 text-white text-xs px-1.5 py-0">
                    {memberCount}
                  </Badge>
                ) : null;
              })()}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} onDelete={handleDeletePost} />
          ))}
          
          {/* Infinite scroll loading indicator */}
          {isLoadingMore && (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
            </div>
          )}
          
          {/* End of posts message */}
          {!hasMorePosts && posts.length > 0 && (
            <div className="text-center py-8 text-gray-500">
              <p>You've reached the end of the feed</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="agent" className="space-y-4">
          {posts
            .filter((post) => post.author.role === "agent")
            .map((post) => (
              <PostCard key={post.id} post={post} onDelete={handleDeletePost} />
            ))}
          
          {/* Show loading/end message only on filtered view if applicable */}
          {isLoadingMore && (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
            </div>
          )}
        </TabsContent>

        <TabsContent value="community" className="space-y-4">
          {posts
            .filter((post) => post.author.role === "member")
            .map((post) => (
              <PostCard key={post.id} post={post} onDelete={handleDeletePost} />
            ))}
          
          {/* Show loading/end message only on filtered view if applicable */}
          {isLoadingMore && (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Helper function to add a reply to the correct comment in the nested structure
function addReplyToComments(
  comments: Comment[],
  newReply: Comment,
  parentId: string
): Comment[] {
  return comments.map((comment) => {
    if (comment.id === parentId) {
      // Found the parent, add reply
      return {
        ...comment,
        replyCount: comment.replyCount + 1,
        replies: [...(comment.replies || []), newReply],
      };
    }
    // Check nested replies
    if (comment.replies && comment.replies.length > 0) {
      return {
        ...comment,
        replies: addReplyToComments(comment.replies, newReply, parentId),
      };
    }
    return comment;
  });
}

// CommentItem component for rendering nested comments
interface CommentItemProps {
  comment: Comment;
  postId: string;
  onReplyAdded: (reply: Comment, parentId: string) => void;
  depth: number;
}

function CommentItem({
  comment,
  postId,
  onReplyAdded,
  depth,
}: CommentItemProps) {
  const [showReplyInput, setShowReplyInput] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [isPostingReply, setIsPostingReply] = useState(false);
  const [showReplies, setShowReplies] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const { isLoggedIn, user } = useAuth();

  const handleReplyEmojiSelect = (emoji: string) => {
    setReplyContent((prev) => prev + emoji);
    setShowEmojiPicker(false);
  };

  const hasReplies = comment.replies && comment.replies.length > 0;
  const maxDepth = 2; // Maximum nesting level

  const handleSubmitReply = async () => {
    if (!replyContent.trim() || !isLoggedIn) return;

    setIsPostingReply(true);
    try {
      const token = getToken();
      if (token) {
        const reply = await addReply(postId, comment.id, replyContent, token);
        onReplyAdded(reply, comment.id);
        setReplyContent("");
        setShowReplyInput(false);
        setShowReplies(true); // Show replies after adding one
        toast.success("Reply added!");
      }
    } catch (err) {
      console.error("Failed to add reply:", err);
      toast.error("Failed to add reply");
    } finally {
      setIsPostingReply(false);
    }
  };

  // Prepend @handle to reply if available
  const handleReplyClick = () => {
    setShowReplyInput(true);
    if (comment.author.handle) {
      setReplyContent(`@${comment.author.handle} `);
    }
  };

  return (
    <div
      className={`${
        depth > 0
          ? "ml-6 pl-3 border-l-2 border-gray-200 dark:border-gray-700"
          : ""
      }`}
    >
      <div className="flex gap-2">
        <Avatar className="h-7 w-7 shrink-0">
          <AvatarImage src={comment.author.avatar || "/placeholder.svg"} />
          <AvatarFallback className="text-xs">
            {comment.author.name[0]}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg px-3 py-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium">{comment.author.name}</span>
              {comment.author.handle && (
                <span className="text-xs text-gray-500">
                  @{comment.author.handle}
                </span>
              )}
              <span className="text-xs text-gray-500">
                {formatRelativeTime(comment.createdAt)}
              </span>
            </div>
            <p className="text-sm text-gray-700 dark:text-gray-300 break-words">
              {comment.content}
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-3 mt-1 ml-1">
            {isLoggedIn && depth < maxDepth && (
              <button
                onClick={handleReplyClick}
                className="text-xs text-gray-500 hover:text-purple-600 dark:hover:text-purple-400 flex items-center gap-1"
              >
                <Reply className="h-3 w-3" />
                Reply
              </button>
            )}
            {hasReplies && (
              <button
                onClick={() => setShowReplies(!showReplies)}
                className="text-xs text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 flex items-center gap-1"
              >
                {showReplies ? (
                  <>
                    <ChevronUp className="h-3 w-3" />
                    Hide {comment.replyCount}{" "}
                    {comment.replyCount === 1 ? "reply" : "replies"}
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3 w-3" />
                    View {comment.replyCount}{" "}
                    {comment.replyCount === 1 ? "reply" : "replies"}
                  </>
                )}
              </button>
            )}
          </div>

          {/* Reply input */}
          {showReplyInput && (
            <div className="flex gap-2 mt-2">
              <Avatar className="h-6 w-6 shrink-0">
                <AvatarImage src={user?.avatar || "/placeholder.svg"} />
                <AvatarFallback className="text-xs">
                  {user?.name?.[0] || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 flex gap-2">
                <MentionInput
                  placeholder="Write a reply..."
                  value={replyContent}
                  onChange={setReplyContent}
                  className="flex-1 h-7 text-sm"
                  disabled={isPostingReply}
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmitReply();
                    }
                    if (e.key === "Escape") {
                      setShowReplyInput(false);
                      setReplyContent("");
                    }
                  }}
                />
                <Popover
                  open={showEmojiPicker}
                  onOpenChange={setShowEmojiPicker}
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/30"
                      disabled={isPostingReply}
                    >
                      <Smile className="h-4 w-4" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-64 p-2" align="end">
                    <div className="grid grid-cols-8 gap-1">
                      {EMOJI_LIST.map((emoji, index) => (
                        <button
                          key={index}
                          className="p-1 hover:bg-purple-100 dark:hover:bg-purple-900/30 rounded text-lg"
                          onClick={() => handleReplyEmojiSelect(emoji)}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </PopoverContent>
                </Popover>
                <Button
                  size="sm"
                  className="h-7 text-xs"
                  onClick={handleSubmitReply}
                  disabled={!replyContent.trim() || isPostingReply}
                >
                  {isPostingReply ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    "Reply"
                  )}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 text-xs"
                  onClick={() => {
                    setShowReplyInput(false);
                    setReplyContent("");
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {/* Nested replies */}
          {showReplies && hasReplies && (
            <div className="mt-2 space-y-2">
              {comment.replies!.map((reply) => (
                <CommentItem
                  key={reply.id}
                  comment={reply}
                  postId={postId}
                  onReplyAdded={onReplyAdded}
                  depth={depth + 1}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Video embed component for YouTube and Vimeo
interface VideoEmbedProps {
  url: string;
  preview?: boolean; // Show smaller preview in post creation
}

function VideoEmbed({ url, preview = false }: VideoEmbedProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [videoTitle, setVideoTitle] = useState<string>("");

  // Parse video URL and extract video ID and provider
  const parseVideoUrl = (
    videoUrl: string
  ): { provider: "youtube" | "vimeo" | null; videoId: string | null } => {
    if (!videoUrl) return { provider: null, videoId: null };

    // YouTube patterns
    const youtubePatterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    ];
    for (const pattern of youtubePatterns) {
      const match = videoUrl.match(pattern);
      if (match) return { provider: "youtube", videoId: match[1] };
    }

    // Vimeo patterns
    const vimeoPatterns = [
      /vimeo\.com\/(\d+)/,
      /player\.vimeo\.com\/video\/(\d+)/,
    ];
    for (const pattern of vimeoPatterns) {
      const match = videoUrl.match(pattern);
      if (match) return { provider: "vimeo", videoId: match[1] };
    }

    return { provider: null, videoId: null };
  };

  const { provider, videoId } = parseVideoUrl(url);

  // Get thumbnail URL
  useEffect(() => {
    if (!provider || !videoId) return;

    if (provider === "youtube") {
      // YouTube thumbnails are predictable
      setThumbnailUrl(`https://img.youtube.com/vi/${videoId}/hqdefault.jpg`);
      setVideoTitle("YouTube Video");
    } else if (provider === "vimeo") {
      // Vimeo needs API call for thumbnail
      fetch(`https://vimeo.com/api/v2/video/${videoId}.json`)
        .then((res) => res.json())
        .then((data) => {
          if (data && data[0]) {
            setThumbnailUrl(data[0].thumbnail_large);
            setVideoTitle(data[0].title || "Vimeo Video");
          }
        })
        .catch(() => {
          setThumbnailUrl(null);
          setVideoTitle("Vimeo Video");
        });
    }
  }, [provider, videoId]);

  if (!provider || !videoId) {
    return (
      <div
        className={`${
          preview ? "h-32" : "h-48"
        } bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center`}
      >
        <p className="text-sm text-gray-500">Invalid video URL</p>
      </div>
    );
  }

  const getEmbedUrl = () => {
    if (provider === "youtube") {
      return `https://www.youtube.com/embed/${videoId}?autoplay=1`;
    } else if (provider === "vimeo") {
      return `https://player.vimeo.com/video/${videoId}?autoplay=1`;
    }
    return "";
  };

  const containerClass = preview
    ? "relative rounded-lg overflow-hidden h-40 bg-black"
    : "relative rounded-lg overflow-hidden aspect-video bg-black mt-3";

  if (isPlaying) {
    return (
      <div className={containerClass}>
        <iframe
          src={getEmbedUrl()}
          className="absolute inset-0 w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title={videoTitle}
        />
      </div>
    );
  }

  return (
    <div
      className={`${containerClass} cursor-pointer group`}
      onClick={() => setIsPlaying(true)}
    >
      {thumbnailUrl ? (
        <img
          src={thumbnailUrl}
          alt={videoTitle}
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
          <Video className="h-12 w-12 text-gray-400" />
        </div>
      )}

      {/* Play button overlay */}
      <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/40 transition-colors">
        <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
          <Play className="h-8 w-8 text-white fill-white ml-1" />
        </div>
      </div>

      {/* Provider badge */}
      <div className="absolute bottom-2 left-2">
        <Badge variant="secondary" className="bg-black/70 text-white text-xs">
          {provider === "youtube" ? "YouTube" : "Vimeo"}
        </Badge>
      </div>
    </div>
  );
}

// LinkedIn-style image grid component
interface ImageGridProps {
  images: string[];
}

function ImageGrid({ images }: ImageGridProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  if (!images || images.length === 0) return null;

  const openLightbox = (index: number) => {
    setCurrentImageIndex(index);
    setLightboxOpen(true);
  };

  const closeLightbox = () => setLightboxOpen(false);

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  // LinkedIn-style grid layouts
  const getGridLayout = () => {
    switch (images.length) {
      case 1:
        return (
          <div
            className="mt-3 rounded-lg overflow-hidden cursor-pointer"
            onClick={() => openLightbox(0)}
          >
            <img
              src={images[0]}
              alt="Post image"
              className="w-full h-auto max-h-[500px] object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/placeholder.svg";
              }}
            />
          </div>
        );
      case 2:
        return (
          <div className="mt-3 grid grid-cols-2 gap-1 rounded-lg overflow-hidden">
            {images.map((img, idx) => (
              <div
                key={idx}
                className="cursor-pointer aspect-square"
                onClick={() => openLightbox(idx)}
              >
                <img
                  src={img}
                  alt={`Post image ${idx + 1}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "/placeholder.svg";
                  }}
                />
              </div>
            ))}
          </div>
        );
      case 3:
        return (
          <div className="mt-3 grid grid-cols-2 gap-1 rounded-lg overflow-hidden">
            <div
              className="row-span-2 cursor-pointer"
              onClick={() => openLightbox(0)}
            >
              <img
                src={images[0]}
                alt="Post image 1"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/placeholder.svg";
                }}
              />
            </div>
            <div className="cursor-pointer" onClick={() => openLightbox(1)}>
              <img
                src={images[1]}
                alt="Post image 2"
                className="w-full h-full object-cover aspect-square"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/placeholder.svg";
                }}
              />
            </div>
            <div className="cursor-pointer" onClick={() => openLightbox(2)}>
              <img
                src={images[2]}
                alt="Post image 3"
                className="w-full h-full object-cover aspect-square"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/placeholder.svg";
                }}
              />
            </div>
          </div>
        );
      case 4:
        return (
          <div className="mt-3 grid grid-cols-2 gap-1 rounded-lg overflow-hidden">
            {images.map((img, idx) => (
              <div
                key={idx}
                className="cursor-pointer aspect-square"
                onClick={() => openLightbox(idx)}
              >
                <img
                  src={img}
                  alt={`Post image ${idx + 1}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "/placeholder.svg";
                  }}
                />
              </div>
            ))}
          </div>
        );
      default:
        // 5+ images - show 4 with +N overlay
        return (
          <div className="mt-3 grid grid-cols-2 gap-1 rounded-lg overflow-hidden">
            {images.slice(0, 4).map((img, idx) => (
              <div
                key={idx}
                className="relative cursor-pointer aspect-square"
                onClick={() => openLightbox(idx)}
              >
                <img
                  src={img}
                  alt={`Post image ${idx + 1}`}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "/placeholder.svg";
                  }}
                />
                {idx === 3 && images.length > 4 && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <span className="text-white text-3xl font-bold">
                      +{images.length - 4}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        );
    }
  };

  return (
    <>
      {getGridLayout()}

      {/* Lightbox Modal */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-4xl w-full bg-black/95 border-none p-0">
          {/* Visually hidden title for accessibility */}
          <DialogTitle className="sr-only">
            Image {currentImageIndex + 1} of {images.length}
          </DialogTitle>
          <div className="relative flex items-center justify-center min-h-[60vh]">
            {/* Close button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={closeLightbox}
              className="absolute top-2 right-2 z-10 text-white hover:bg-white/20 rounded-full"
            >
              <X className="h-6 w-6" />
            </Button>

            {/* Previous button */}
            {images.length > 1 && (
              <Button
                variant="ghost"
                size="icon"
                onClick={prevImage}
                className="absolute left-2 z-10 text-white hover:bg-white/20 rounded-full h-12 w-12"
              >
                <ChevronUp className="h-8 w-8 rotate-[-90deg]" />
              </Button>
            )}

            {/* Current image */}
            <img
              src={images[currentImageIndex]}
              alt={`Image ${currentImageIndex + 1}`}
              className="max-h-[80vh] max-w-full object-contain"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/placeholder.svg";
              }}
            />

            {/* Next button */}
            {images.length > 1 && (
              <Button
                variant="ghost"
                size="icon"
                onClick={nextImage}
                className="absolute right-2 z-10 text-white hover:bg-white/20 rounded-full h-12 w-12"
              >
                <ChevronDown className="h-8 w-8 rotate-[-90deg]" />
              </Button>
            )}

            {/* Image counter */}
            {images.length > 1 && (
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-white bg-black/50 px-3 py-1 rounded-full text-sm">
                {currentImageIndex + 1} / {images.length}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

interface PostCardProps {
  post: Post;
  onDelete?: (postId: string) => void;
}

function PostCard({ post, onDelete }: PostCardProps) {
  // Initialize liked state from server data (persists across refresh!)
  const [liked, setLiked] = useState(post.isLikedByCurrentUser ?? false);
  const [likeCount, setLikeCount] = useState(post.likes);
  const [saved, setSaved] = useState(false);
  const [isLiking, setIsLiking] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  const [isPostingComment, setIsPostingComment] = useState(false);
  const [showCommentEmojiPicker, setShowCommentEmojiPicker] = useState(false);
  // Likers state
  const [showLikersModal, setShowLikersModal] = useState(false);
  const [likers, setLikers] = useState<PostLiker[]>([]);
  const [isLoadingLikers, setIsLoadingLikers] = useState(false);
  const [likersPreview, setLikersPreview] = useState<PostLiker[]>([]);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);
  const { isLoggedIn, user } = useAuth();
  // Use global connection context for synced state across all components
  const { isConnected, connect, disconnect, isConnecting } = useConnections();

  // Check if connected using global state (falls back to API data initially)
  const following =
    isConnected(post.author.id) ||
    (post.author.isConnectedToCurrentUser ?? false);
  const isFollowing = isConnecting(post.author.id);

  const isAgent = post.author.role === "agent";
  const isOwnPost = user?.id === post.authorId || user?.id === post.author?.id;

  // Fetch likers preview for tooltip (first 3 likers)
  const fetchLikersPreview = async () => {
    if (likersPreview.length > 0 || isLoadingPreview || likeCount === 0) return;

    setIsLoadingPreview(true);
    try {
      const token = getToken();
      if (token) {
        const response = await getPostLikers(post.id, token, 1, 3);
        setLikersPreview(response.likers as PostLiker[]);
      }
    } catch (err) {
      console.error("Failed to fetch likers preview:", err);
    } finally {
      setIsLoadingPreview(false);
    }
  };

  // Fetch all likers for modal
  const fetchAllLikers = async () => {
    if (likeCount === 0) return;

    setIsLoadingLikers(true);
    setShowLikersModal(true);
    try {
      const token = getToken();
      if (token) {
        const response = await getPostLikers(post.id, token, 1, 50);
        setLikers(response.likers as PostLiker[]);
      }
    } catch (err) {
      console.error("Failed to fetch likers:", err);
      toast.error("Failed to load likers");
    } finally {
      setIsLoadingLikers(false);
    }
  };

  const handleToggleComments = async () => {
    if (!showComments && comments.length === 0) {
      setIsLoadingComments(true);
      try {
        const token = getToken();
        if (token) {
          const fetchedComments = await getPostComments(post.id, token);
          setComments(fetchedComments);
        }
      } catch (err) {
        console.error("Failed to fetch comments:", err);
      } finally {
        setIsLoadingComments(false);
      }
    }
    setShowComments(!showComments);
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || !isLoggedIn) return;

    setIsPostingComment(true);
    try {
      const token = getToken();
      if (token) {
        const comment = await addComment(post.id, newComment, token);
        setComments([comment, ...comments]);
        setNewComment("");
        toast.success("Comment added!");
      }
    } catch (err) {
      console.error("Failed to add comment:", err);
      toast.error("Failed to add comment");
    } finally {
      setIsPostingComment(false);
    }
  };

  const handleCommentEmojiSelect = (emoji: string) => {
    setNewComment((prev) => prev + emoji);
    setShowCommentEmojiPicker(false);
  };

  const handleFollow = async () => {
    if (!isLoggedIn) {
      toast.error("Please login to connect with users");
      return;
    }

    // Use global connection context for synced state
    if (following) {
      await disconnect(post.author.id, post.author.name);
    } else {
      await connect(post.author.id, post.author.name);
    }
  };

  const handleLike = async () => {
    if (!isLoggedIn) {
      toast.error("Please login to like posts");
      return;
    }

    // Store previous state for rollback
    const previousLiked = liked;
    const previousLikeCount = likeCount;

    // Optimistic update
    setLiked(!liked);
    setLikeCount((prev) => (liked ? prev - 1 : prev + 1));

    setIsLiking(true);
    try {
      const token = getToken();
      if (token) {
        if (previousLiked) {
          await unlikePost(post.id, token);
        } else {
          await likePost(post.id, token);
        }
      }
    } catch (err) {
      console.error("Failed to like post:", err);
      // Rollback on error
      setLiked(previousLiked);
      setLikeCount(previousLikeCount);
      toast.error("Failed to update like. Please try again.");
    } finally {
      setIsLiking(false);
    }
  };

  const handleDelete = async () => {
    if (!isLoggedIn || !isOwnPost) {
      toast.error("You can only delete your own posts");
      return;
    }

    if (
      !confirm(
        "Are you sure you want to delete this post? This action cannot be undone."
      )
    ) {
      return;
    }

    setIsDeleting(true);
    try {
      const token = getToken();
      if (token) {
        await deletePost(post.id, token);
        toast.success("Post deleted successfully");
        onDelete?.(post.id);
      }
    } catch (err) {
      console.error("Failed to delete post:", err);
      toast.error("Failed to delete post. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Card className="border-purple-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex items-start gap-3">
          <Avatar>
            <AvatarImage
              src={post.author.avatar || "/placeholder.svg"}
              alt={post.author.name}
            />
            <AvatarFallback
              className={
                isAgent
                  ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                  : "bg-gradient-to-r from-green-500 to-teal-500 text-white"
              }
            >
              {post.author.name[0]}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex items-center gap-1">
              <span className="font-semibold">{post.author.name}</span>
              {post.author.isVerified && (
                <CheckCircle className="h-4 w-4 text-blue-500 fill-blue-500" />
              )}
              {isAgent && (
                <Badge
                  variant="outline"
                  className="text-xs bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800 ml-1"
                >
                  Real Estate Agent
                </Badge>
              )}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
              <span>@{post.author.name.toLowerCase().replace(/\s+/g, "")}</span>
              <span>•</span>
              <span>{formatRelativeTime(post.createdAt)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {post.author.id !== user?.id && (
              <Button
                variant="ghost"
                size="sm"
                className={`rounded-full px-3 ${
                  following
                    ? "bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 hover:bg-purple-200 dark:hover:bg-purple-900/50"
                    : "border border-purple-300 dark:border-purple-700 hover:bg-purple-50 dark:hover:bg-purple-900/20"
                }`}
                onClick={handleFollow}
                disabled={isFollowing}
              >
                {isFollowing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : following ? (
                  <>
                    <UserCheck className="h-4 w-4 mr-1" />
                    <span className="text-xs">Connected</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4 mr-1" />
                    <span className="text-xs">Connect</span>
                  </>
                )}
              </Button>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-full hover:bg-purple-50 dark:hover:bg-gray-800"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setSaved(!saved)}>
                  <Bookmark
                    className={`h-4 w-4 mr-2 ${
                      saved ? "fill-purple-500 text-purple-500" : ""
                    }`}
                  />
                  {saved ? "Unsave post" : "Save post"}
                </DropdownMenuItem>
                {isOwnPost && (
                  <DropdownMenuItem
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-950"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    {isDeleting ? "Deleting..." : "Delete post"}
                  </DropdownMenuItem>
                )}
                {!isOwnPost && (
                  <>
                    <DropdownMenuItem>
                      <Flag className="h-4 w-4 mr-2" />
                      Report post
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <UserX className="h-4 w-4 mr-2" />
                      Hide posts from this user
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>
      <CardContent className="py-2">
        <p className="text-gray-800 dark:text-gray-200">{post.content}</p>
        {post.location && (
          <div className="flex items-center gap-1 mt-2 text-sm text-gray-500 dark:text-gray-400">
            <MapPin className="h-3 w-3" />
            <span>{post.location}</span>
          </div>
        )}
        {/* LinkedIn-style image grid */}
        {(post.images && post.images.length > 0) || post.image ? (
          <ImageGrid
            images={
              post.images && post.images.length > 0
                ? post.images
                : post.image
                ? [post.image]
                : []
            }
          />
        ) : null}

        {/* Video embed */}
        {post.videoUrl && <VideoEmbed url={post.videoUrl} />}
      </CardContent>
      {/* Likers Modal */}
      <Dialog open={showLikersModal} onOpenChange={setShowLikersModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-red-500 fill-red-500" />
              People who liked this ({likeCount})
            </DialogTitle>
          </DialogHeader>
          <div className="max-h-[400px] overflow-y-auto">
            {isLoadingLikers ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
              </div>
            ) : likers.length > 0 ? (
              <div className="space-y-3">
                {likers.map((liker) => (
                  <div
                    key={liker.id}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
                  >
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={liker.avatar || "/placeholder.svg"} />
                      <AvatarFallback>{liker.name[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="font-medium text-sm truncate">
                          {liker.name}
                        </span>
                        {liker.isVerified && (
                          <CheckCircle className="h-3.5 w-3.5 text-blue-500 fill-blue-500 shrink-0" />
                        )}
                      </div>
                      {liker.handle && (
                        <span className="text-xs text-gray-500">
                          @{liker.handle}
                        </span>
                      )}
                    </div>
                    <Badge variant="outline" className="text-xs shrink-0">
                      {liker.role}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-8">No likes yet</p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <CardFooter className="pt-0 pb-2 flex-col">
        <div className="flex justify-between w-full text-gray-500 dark:text-gray-400">
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="sm"
              className={`flex items-center gap-1 ${
                liked ? "text-red-500" : ""
              } hover:bg-red-50 dark:hover:bg-red-950`}
              onClick={handleLike}
              disabled={isLiking}
            >
              <Heart
                className={`h-4 w-4 ${
                  liked ? "fill-red-500 text-red-500" : ""
                }`}
              />
            </Button>
            {/* Like count with tooltip and click to open modal */}
            <Popover>
              <PopoverTrigger asChild>
                <button
                  className="text-sm hover:text-red-500 hover:underline cursor-pointer transition-colors"
                  onMouseEnter={fetchLikersPreview}
                  onClick={(e) => {
                    e.preventDefault();
                    if (likeCount > 0 && isLoggedIn) {
                      fetchAllLikers();
                    }
                  }}
                  disabled={likeCount === 0}
                >
                  {likeCount}
                </button>
              </PopoverTrigger>
              {likeCount > 0 && isLoggedIn && (
                <PopoverContent className="w-48 p-2" align="start">
                  {isLoadingPreview ? (
                    <div className="flex items-center justify-center py-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </div>
                  ) : likersPreview.length > 0 ? (
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-gray-500 mb-2">
                        Liked by:
                      </p>
                      {likersPreview.map((liker) => (
                        <div
                          key={liker.id}
                          className="flex items-center gap-2 text-sm"
                        >
                          <Avatar className="h-5 w-5">
                            <AvatarImage
                              src={liker.avatar || "/placeholder.svg"}
                            />
                            <AvatarFallback className="text-[10px]">
                              {liker.name[0]}
                            </AvatarFallback>
                          </Avatar>
                          <span className="truncate">{liker.name}</span>
                        </div>
                      ))}
                      {likeCount > 3 && (
                        <p className="text-xs text-gray-500 mt-1">
                          and {likeCount - 3} more...
                        </p>
                      )}
                      <p
                        className="text-xs text-purple-600 mt-2 cursor-pointer hover:underline"
                        onClick={fetchAllLikers}
                      >
                        Click to see all
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-gray-500">Loading...</p>
                  )}
                </PopoverContent>
              )}
            </Popover>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className={`flex items-center gap-1 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950 dark:hover:text-blue-400 ${
              showComments ? "text-blue-600 dark:text-blue-400" : ""
            }`}
            onClick={handleToggleComments}
          >
            <MessageCircle
              className={`h-4 w-4 ${showComments ? "fill-blue-100" : ""}`}
            />
            <span>{post.comments + comments.length}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="flex items-center gap-1 hover:bg-green-50 hover:text-green-600 dark:hover:bg-green-950 dark:hover:text-green-400"
          >
            <Share2 className="h-4 w-4" />
            <span>{post.shares}</span>
          </Button>
        </div>

        {/* Comments Section */}
        {showComments && (
          <div className="w-full mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
            {/* Add comment input */}
            {isLoggedIn && (
              <div className="flex gap-2 mb-3">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user?.avatar || "/placeholder.svg"} />
                  <AvatarFallback className="text-xs">
                    {user?.name?.[0] || "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 flex gap-2">
                  <MentionInput
                    placeholder="Write a comment... (use @ to mention)"
                    value={newComment}
                    onChange={setNewComment}
                    className="flex-1 h-8 text-sm"
                    disabled={isPostingComment}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleAddComment();
                      }
                    }}
                  />
                  <Popover
                    open={showCommentEmojiPicker}
                    onOpenChange={setShowCommentEmojiPicker}
                  >
                    <PopoverTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/30"
                        disabled={isPostingComment}
                      >
                        <Smile className="h-4 w-4" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-64 p-2" align="end">
                      <div className="grid grid-cols-8 gap-1">
                        {EMOJI_LIST.map((emoji, index) => (
                          <button
                            key={index}
                            className="p-1 hover:bg-purple-100 dark:hover:bg-purple-900/30 rounded text-lg"
                            onClick={() => handleCommentEmojiSelect(emoji)}
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    </PopoverContent>
                  </Popover>
                  <Button
                    size="sm"
                    className="h-8"
                    onClick={handleAddComment}
                    disabled={!newComment.trim() || isPostingComment}
                  >
                    {isPostingComment ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      "Post"
                    )}
                  </Button>
                </div>
              </div>
            )}

            {/* Comments list with nested replies */}
            {isLoadingComments ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
              </div>
            ) : comments.length > 0 ? (
              <div className="space-y-3 max-h-[400px] overflow-y-auto">
                {comments.map((comment) => (
                  <CommentItem
                    key={comment.id}
                    comment={comment}
                    postId={post.id}
                    onReplyAdded={(newReply, parentId) => {
                      // Update the comments state with the new reply
                      setComments((prev) =>
                        addReplyToComments(prev, newReply, parentId)
                      );
                    }}
                    depth={0}
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 text-center py-2">
                No comments yet. Be the first to comment!
              </p>
            )}
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
