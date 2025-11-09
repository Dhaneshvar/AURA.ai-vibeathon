import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Send,
  Mic,
  Upload,
  Image as ImageIcon,
  MapPin,
  MessageSquare,
  Map as MapIcon,
  X,
  ChevronDown,
  ChevronRight,
  Phone,
  PhoneOff,
  Loader2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

type Message = {
  type: "user" | "ai" | "thinking" | "agent4_confirm";
  message: string;
  timestamp: string;
  file?: { name: string; type: string; url: string };
  analysis?: { title: string; content: string };
  thinking?: {
    agent: string;
    title: string;
    status: "running" | "success" | "error";
    isOpen?: boolean;
  };
  agentData?: any;
  agent4Data?: any;
};

type CategorySelection = {
  category: string;
  icon: string;
  order: number;
};

export default function LiveMapPlanner() {
  const mapRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [map, setMap] = useState<L.Map | null>(null);
  const [markersLayer, setMarkersLayer] = useState<L.LayerGroup | null>(null);
  const [routeLayer, setRouteLayer] = useState<L.FeatureGroup | null>(null);
  const [scanningLayer, setScanningLayer] = useState<L.Circle | null>(null);
  const [facilitiesMarkers, setFacilitiesMarkers] =
    useState<L.LayerGroup | null>(null);

  const [currentCenter, setCurrentCenter] = useState({
    lat: 12.9352,
    lon: 77.6245,
  });
  const [placeInput, setPlaceInput] = useState("Koramangala, Bengaluru");
  const [category, setCategory] = useState("hotel");
  const [radius, setRadius] = useState("5");
  const [maxResults, setMaxResults] = useState("10");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  // Multi-category selection
  const [selectedCategories, setSelectedCategories] = useState<
    CategorySelection[]
  >([]);

  const [plannerStops, setPlannerStops] = useState<any[]>([]);
  const [lastPlannerResponse, setLastPlannerResponse] = useState<any>(null);
  const [plannerSummary, setPlannerSummary] = useState("");

  // View toggle
  const [isRecording, setIsRecording] = useState(false);
  const [sidebarShowChat, setSidebarShowChat] = useState(false);

  const [messages, setMessages] = useState<Message[]>([
    {
      type: "ai",
      message:
        "Hi, I am your Agent powered by Replit to help you report incidents instantly!",
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [showAgent4Dialog, setShowAgent4Dialog] = useState(false);
  const [showCallingPopup, setShowCallingPopup] = useState(false);
  const [agent4Summary, setAgent4Summary] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const categoryOptions = [
    { value: "hotel", label: "🏨 Hotel", icon: "🏨" },
    { value: "theatre", label: "🎭 Theatre", icon: "🎭" },
    { value: "park", label: "🌳 Park", icon: "🌳" },
    { value: "restaurant", label: "🍽️ Restaurant", icon: "🍽️" },
    { value: "hospital", label: "🏥 Hospital", icon: "🏥" },
  ];

  useEffect(() => {
    if (!mapRef.current || map) return;

    const newMap = L.map(mapRef.current).setView(
      [currentCenter.lat, currentCenter.lon],
      13,
    );
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "© OpenStreetMap contributors",
    }).addTo(newMap);

    const markers = L.layerGroup().addTo(newMap);
    const routes = L.featureGroup().addTo(newMap);

    // Current location marker with distinct icon
    const currentLocationIcon = L.divIcon({
      html: `<div style="background:#3b82f6;color:white;border-radius:50%;width:40px;height:40px;display:flex;align-items:center;justify-content:center;border:3px solid white;font-size:20px;box-shadow:0 3px 8px rgba(0,0,0,0.4)">📍</div>`,
      className: "",
      iconSize: [40, 40],
      iconAnchor: [20, 20],
    });

    L.marker([currentCenter.lat, currentCenter.lon], {
      icon: currentLocationIcon,
    })
      .addTo(markers)
      .bindPopup("<b>Your Location</b>")
      .openPopup();

    setMap(newMap);
    setMarkersLayer(markers);
    setRouteLayer(routes);

    return () => {
      newMap.remove();
    };
  }, []);

  const handleCategoryClick = () => {
    const categoryObj = categoryOptions.find((c) => c.value === category);
    if (!categoryObj) return;

    const existingIndex = selectedCategories.findIndex(
      (c) => c.category === category,
    );

    if (existingIndex >= 0) {
      // Remove category and renumber
      setSelectedCategories((prev) => {
        const filtered = prev.filter((c) => c.category !== category);
        // Renumber the remaining categories
        return filtered.map((c, index) => ({ ...c, order: index + 1 }));
      });
    } else {
      // Add category with next order number
      const nextOrder = selectedCategories.length + 1;
      setSelectedCategories((prev) => [
        ...prev,
        {
          category: category,
          icon: categoryObj.icon,
          order: nextOrder,
        },
      ]);
    }
  };

  const removeCategory = (categoryToRemove: string) => {
    setSelectedCategories((prev) => {
      const filtered = prev.filter((c) => c.category !== categoryToRemove);
      // Renumber the remaining categories
      return filtered.map((c, index) => ({ ...c, order: index + 1 }));
    });
  };

  const clearAllCategories = () => {
    setSelectedCategories([]);
  };

  const flyToCenter = (label: string) => {
    if (!map || !markersLayer) return;
    markersLayer.clearLayers();
    routeLayer?.clearLayers();
    map.flyTo([currentCenter.lat, currentCenter.lon], 15, {
      animate: true,
      duration: 1.2,
    });

    // Current location marker with distinct icon
    const currentLocationIcon = L.divIcon({
      html: `<div style="background:#3b82f6;color:white;border-radius:50%;width:40px;height:40px;display:flex;align-items:center;justify-content:center;border:3px solid white;font-size:20px;box-shadow:0 3px 8px rgba(0,0,0,0.4)">📍</div>`,
      className: "",
      iconSize: [40, 40],
      iconAnchor: [20, 20],
    });

    L.marker([currentCenter.lat, currentCenter.lon], {
      icon: currentLocationIcon,
    })
      .addTo(markersLayer)
      .bindPopup(label)
      .openPopup();
  };

  const handleSearchPlace = async () => {
    const q = placeInput.trim();
    if (!q) {
      alert("Enter place");
      return;
    }

    const coordMatch = q.match(
      /^\s*([+-]?\d+(\.\d+)?)\s*,\s*([+-]?\d+(\.\d+)?)\s*$/,
    );
    if (coordMatch) {
      const newCenter = {
        lat: parseFloat(coordMatch[1]),
        lon: parseFloat(coordMatch[3]),
      };
      setCurrentCenter(newCenter);
      flyToCenter("Search center");
      return;
    }

    try {
      setStatus("Geocoding...");
      setLoading(true);
      const resp = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(q)}&limit=1`,
      );
      const data = await resp.json();
      setStatus("");
      setLoading(false);

      if (!data || data.length === 0) {
        alert("Not found");
        return;
      }

      const newCenter = {
        lat: parseFloat(data[0].lat),
        lon: parseFloat(data[0].lon),
      };
      setCurrentCenter(newCenter);
      const placeName = data[0].display_name || data[0].name || q;
      setPlaceInput(placeName);
      flyToCenter(placeName);
    } catch (e: any) {
      setStatus("");
      setLoading(false);
      alert("Geocode failed: " + e.message);
    }
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation not supported");
      return;
    }

    setStatus("Detecting location...");
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const newCenter = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        };
        setCurrentCenter(newCenter);

        // Reverse geocode to get place name
        try {
          const resp = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${newCenter.lat}&lon=${newCenter.lon}`,
          );
          const data = await resp.json();
          const placeName =
            data.display_name ||
            data.name ||
            `${newCenter.lat.toFixed(5)}, ${newCenter.lon.toFixed(5)}`;
          setPlaceInput(placeName);
          flyToCenter(placeName);
        } catch (e) {
          // Fallback to coordinates if reverse geocoding fails
          setPlaceInput(
            `${newCenter.lat.toFixed(5)}, ${newCenter.lon.toFixed(5)}`,
          );
          flyToCenter("My location");
        }

        setStatus("");
        setLoading(false);
      },
      (err) => {
        setStatus("");
        setLoading(false);
        alert("Geolocation error: " + err.message);
      },
      { timeout: 10000, enableHighAccuracy: true },
    );
  };

  const handleFindNearby = async () => {
    if (!markersLayer) return;

    try {
      setStatus("Searching nearby...");
      setLoading(true);
      markersLayer.clearLayers();

      const radius_m = Math.round(parseFloat(radius) * 1000);
      const max_results = Math.max(
        1,
        Math.min(200, parseInt(maxResults) || 10),
      );

      const resp = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lat: currentCenter.lat,
          lon: currentCenter.lon,
          radius_m,
          category,
          max_results,
        }),
      });

      const data = await resp.json();
      setStatus("");
      setLoading(false);

      if (!resp.ok) throw new Error(data.error || "Search failed");

      const results = data.results || [];
      if (!results.length) {
        appendAiMsg("No results found.");
        return;
      }

      results.forEach((res: any) => {
        const iconHtml =
          category === "hotel"
            ? "🏨"
            : category === "theatre"
              ? "🎭"
              : category === "park"
                ? "🌳"
                : "📍";
        const divIcon = L.divIcon({
          html: `<div style="background:hsl(var(--primary));color:white;border-radius:50%;width:30px;height:30px;display:flex;align-items:center;justify-content:center;border:2px solid white;font-size:14px">${iconHtml}</div>`,
          className: "",
          iconSize: [30, 30],
          iconAnchor: [15, 15],
        });

        const marker = L.marker([res.lat, res.lon], {
          icon: divIcon,
        }).bindPopup(`<b>${res.name}</b><br>${res.distance_km} km`);
        markersLayer.addLayer(marker);
      });

      const bounds = (markersLayer as any).getBounds();
      if (bounds && bounds.isValid() && map) {
        map.flyToBounds(bounds.pad(0.1), { duration: 1.0 });
      }

      appendAiMsg(`Found ${results.length} ${category}(s) nearby.`);
    } catch (e: any) {
      setStatus("");
      setLoading(false);
      alert("Search failed: " + e.message);
    }
  };

  const handleAutoPlan = async () => {
    try {
      setStatus("Auto-planning with selected categories...");
      setLoading(true);

      const resp = await fetch("/api/auto_plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lat: currentCenter.lat,
          lon: currentCenter.lon,
          radius_m: parseInt(radius) * 1000,
          categories:
            selectedCategories.length > 0
              ? selectedCategories
                  .sort((a, b) => a.order - b.order)
                  .map((c) => c.category)
              : undefined,
        }),
      });

      const data = await resp.json();
      setStatus("");
      setLoading(false);

      if (!resp.ok) throw new Error(data.error || "Auto-plan failed");

      setPlannerStops(data.stops || []);
      setLastPlannerResponse(data);
      renderPlannerMarkers(data.stops);
      showCombinedRoute(data.legs, "eco");

      const stopNames = data.stops
        .map((s: any, i: number) => (i === 0 ? "Start" : s.name))
        .join(" → ");
      appendAiMsg(
        `Auto-plan created route: ${stopNames}. Eco route shown (green); click Heavy to see high-CO2 route (orange with dashed lines).`,
      );
    } catch (e: any) {
      setStatus("");
      setLoading(false);
      alert("Auto-plan failed: " + e.message);
    }
  };

  const renderPlannerMarkers = (stops: any[]) => {
    if (!markersLayer) return;
    markersLayer.clearLayers();
    stops.forEach((p, i) => {
      const isStart = i === 0;
      const bgColor = isStart ? "#10b981" : "#10b981";
      const label = isStart ? "START" : `${i}`;

      const divIcon = L.divIcon({
        html: `<div style="background:${bgColor};color:white;border-radius:${isStart ? "8px" : "50%"};width:${isStart ? "60px" : "32px"};height:${isStart ? "28px" : "32px"};display:flex;align-items:center;justify-content:center;border:3px solid white;font-weight:bold;font-size:14px;box-shadow:0 2px 4px rgba(0,0,0,0.3)">${label}</div>`,
        className: "",
        iconSize: isStart ? [60, 28] : [32, 32],
        iconAnchor: isStart ? [30, 14] : [16, 16],
      });
      L.marker([p.lat, p.lon], { icon: divIcon })
        .addTo(markersLayer)
        .bindPopup(
          `<b>${isStart ? "Start Location" : `Stop ${i}: ${p.name}`}</b>`,
        );
    });
  };

  const showCombinedRoute = (legs: any[], pickType: "eco" | "heavy") => {
    if (!routeLayer || !map) return;
    routeLayer.clearLayers();

    let totalDist = 0;
    let totalCO2 = 0;

    // Store all GeoJSON layers and their default styles for interactive highlighting
    const routeLayers: { layer: L.GeoJSON; defaultStyle: any }[] = [];

    legs.forEach((leg: any, legIndex: number) => {
      if (leg.error) return;

      const choice = leg[pickType];
      totalDist += choice.distance_km;
      totalCO2 += choice.co2_kg || 0;

      // Enhanced visual differences for Eco vs Heavy routes
      const color = pickType === "eco" ? "#10b981" : "#ff9500";
      const weight = pickType === "eco" ? 6 : 7;
      const opacity = pickType === "eco" ? 0.85 : 0.9;
      const dashArray = pickType === "eco" ? undefined : "10, 10";

      const defaultStyle = {
        color,
        weight,
        opacity,
        dashArray,
        lineCap: "round" as const,
        lineJoin: "round" as const,
      };

      if (choice.geometry) {
        const geoJsonLayer = L.geoJSON(choice.geometry, {
          style: defaultStyle,
        }).addTo(routeLayer);

        // Store layer and its default style for interactive highlighting
        routeLayers.push({ layer: geoJsonLayer, defaultStyle });

        // Add route label at the midpoint of the actual route geometry
        const routeNumber = legIndex + 1;
        const distanceKm = choice.distance_km.toFixed(1);
        const co2Kg = (choice.co2_kg || 0).toFixed(2);
        const routeLabel =
          pickType === "eco"
            ? `🌱 Eco route ${routeNumber}`
            : `🏭 Heavy route ${routeNumber}`;
        const routeLabelWithMetrics = `${routeLabel} • ${distanceKm} km • ${co2Kg} kg CO₂`;

        // Extract coordinates from the geometry
        let midLat, midLon;
        if (choice.geometry.type === "LineString") {
          const coords = choice.geometry.coordinates;
          const midIndex = Math.floor(coords.length / 2);
          midLon = coords[midIndex][0];
          midLat = coords[midIndex][1];
        } else if (choice.geometry.type === "MultiLineString") {
          // For multi-line strings, use the first line's midpoint
          const firstLine = choice.geometry.coordinates[0];
          const midIndex = Math.floor(firstLine.length / 2);
          midLon = firstLine[midIndex][0];
          midLat = firstLine[midIndex][1];
        } else {
          // Fallback to simple midpoint if geometry type is unexpected
          midLat = (leg.from.lat + leg.to.lat) / 2;
          midLon = (leg.from.lon + leg.to.lon) / 2;
        }

        const labelIcon = L.divIcon({
          html: `<div style="background:${color};color:white;border-radius:14px;padding:8px 14px;font-size:11px;font-weight:bold;border:2px solid white;box-shadow:0 4px 10px rgba(0,0,0,0.5);white-space:nowrap;cursor:pointer;transition:all 0.2s;animation:float 3s ease-in-out infinite" class="route-label-animated">${routeLabelWithMetrics}</div><style>@keyframes float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-3px); } }</style>`,
          className: "",
          iconSize: [240, 34],
          iconAnchor: [120, 17],
        });

        const routeMarker = L.marker([midLat, midLon], { icon: labelIcon })
          .addTo(routeLayer)
          .bindPopup(
            `<b>${routeLabel}</b><br>Distance: ${choice.distance_km.toFixed(2)} km<br>CO₂: ${(choice.co2_kg || 0).toFixed(2)} kg`,
          );

        // Make label clickable to highlight and zoom to this specific route segment
        routeMarker.on("click", () => {
          if (map && geoJsonLayer) {
            // Apply highlight to selected route, dim others
            routeLayers.forEach(({ layer, defaultStyle }, idx) => {
              if (idx === legIndex) {
                // Highlight selected route (thicker, brighter)
                layer.setStyle({
                  ...defaultStyle,
                  weight: 10,
                  opacity: 1,
                });
              } else {
                // Dim other routes
                layer.setStyle({
                  ...defaultStyle,
                  opacity: 0.3,
                });
              }
            });

            // Zoom to this specific route segment
            const bounds = geoJsonLayer.getBounds();
            if (bounds.isValid()) {
              map.flyToBounds(bounds, {
                padding: [50, 50],
                maxZoom: 15,
                duration: 1.0,
              });
              routeMarker.openPopup();
            }
          }
        });
      }
    });

    setPlannerSummary(
      `${pickType === "eco" ? "🌱 Eco Route" : "🏭 Heavy CO₂ Route"} — ${totalDist.toFixed(2)} km • ${totalCO2.toFixed(2)} kg CO₂`,
    );

    if (routeLayer.getLayers().length > 0) {
      const bounds = routeLayer.getBounds();
      if (bounds.isValid()) {
        map.flyToBounds(bounds.pad(0.1), { duration: 1.2 });
      }
    }
  };

  const handleSendChat = async () => {
    const text = chatInput.trim();
    if (!text) return;

    appendUserMsg(text);
    setChatInput("");

    try {
      const resp = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });

      const data = await resp.json();
      appendAiMsg(data.reply || "No reply");

      if (data.action === "auto_plan_suggest") {
        setTimeout(() => handleAutoPlan(), 500);
      }
    } catch (e: any) {
      appendAiMsg("Assistant error: " + e.message);
    }
  };

  const handleVoiceInput = () => {
    if (
      !("webkitSpeechRecognition" in window) &&
      !("SpeechRecognition" in window)
    ) {
      alert(
        "Voice input not supported in this browser. Please use Chrome or Edge.",
      );
      return;
    }

    const SpeechRecognition =
      (window as any).webkitSpeechRecognition ||
      (window as any).SpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = false;

    recognition.onstart = () => {
      setIsRecording(true);
      appendAiMsg("Listening...");
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setChatInput(transcript);
      setIsRecording(false);
      appendAiMsg(`I heard: "${transcript}"`);
    };

    recognition.onerror = (event: any) => {
      setIsRecording(false);
      appendAiMsg(`Voice error: ${event.error}`);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.start();
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileUrl = URL.createObjectURL(file);
    const fileType = file.type.startsWith("image/")
      ? "image"
      : file.type.startsWith("video/")
        ? "video"
        : "file";

    appendUserMsg(`Uploaded ${file.name}`, {
      name: file.name,
      type: fileType,
      url: fileUrl,
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    if (fileType === "video") {
      setIsAnalyzing(true);

      try {
        const formData = new FormData();
        formData.append("video", file);
        formData.append(
          "location",
          JSON.stringify({ lat: currentCenter.lat, lon: currentCenter.lon }),
        );

        const response = await fetch("/api/analyze_video", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          throw new Error("Failed to start analysis");
        }

        const reader = response.body?.getReader();
        const decoder = new TextDecoder();

        if (!reader) throw new Error("No response stream");

        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");

          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.trim() && line.startsWith("data: ")) {
              try {
                const jsonStr = line.slice(6).trim();
                if (!jsonStr) continue;

                const data = JSON.parse(jsonStr);
                console.log("Received stream data:", data);

                if (data.type === "thinking") {
                  // Trigger scanning animation when Agent 2 starts
                  if (data.agent === "Agent 2") {
                    addScanningAnimation();
                  }

                  setMessages((prev) => [
                    ...prev,
                    {
                      type: "thinking",
                      message: data.message || "",
                      timestamp: new Date().toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      }),
                      thinking: {
                        agent: data.agent,
                        title: data.title,
                        status: data.status,
                        isOpen: true,
                      },
                    },
                  ]);
                } else if (data.type === "chat") {
                  // Handle Agent 2 completion - add markers but keep scanning
                  if (data.agent === "Agent 2") {
                    if (data.data && data.data.nearby_places) {
                      setTimeout(() => {
                        addFacilityMarkers(data.data.nearby_places);
                      }, 300);
                    }
                  }

                  // Handle Agent 3 completion - stop scanning and navigate
                  if (data.agent === "Agent 3") {
                    console.log("🎯 Agent 3 completed! Stopping animation...");
                    setTimeout(() => {
                      removeScanningAnimation();
                    }, 100);

                    if (facilitiesMarkers && map) {
                      setTimeout(() => {
                        const layers = facilitiesMarkers.getLayers();
                        if (layers.length > 0) {
                          const bounds = L.featureGroup(layers).getBounds();
                          map.fitBounds(bounds, {
                            padding: [50, 50],
                            maxZoom: 13,
                          });
                        }
                      }, 500);
                    }
                  }

                  // Update the thinking status to "success" for this agent
                  setMessages((prev) => {
                    const updatedMessages = prev.map((msg) => {
                      if (
                        msg.type === "thinking" &&
                        msg.thinking &&
                        msg.thinking.agent === data.agent &&
                        msg.thinking.status === "running"
                      ) {
                        return {
                          ...msg,
                          thinking: {
                            ...msg.thinking,
                            status: "success" as const,
                          },
                        };
                      }
                      return msg;
                    });
                    // Add the completion message with formatted data
                    return [
                      ...updatedMessages,
                      {
                        type: "ai",
                        message: `${data.agent} Analysis Complete`,
                        timestamp: new Date().toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        }),
                        agentData: data.data,
                      },
                    ];
                  });
                } else if (data.type === "agent4_prompt") {
                  console.log("Agent 4 prompt data:", data);
                  setAgent4Summary(data);
                  const confirmMsg = {
                    type: "agent4_confirm" as const,
                    message:
                      "🚨 Analysis complete. Would you like to alert the authorities?",
                    timestamp: new Date().toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    }),
                    agent4Data: data,
                  };
                  console.log("Adding agent4_confirm message:", confirmMsg);
                  setMessages((prev) => {
                    const newMessages = [...prev, confirmMsg];
                    console.log("Updated messages array:", newMessages);
                    return newMessages;
                  });
                } else if (data.type === "call_started") {
                  setShowCallingPopup(true);
                  setMessages((prev) => [
                    ...prev,
                    {
                      type: "ai",
                      message: `Emergency call initiated: ${data.message}`,
                      timestamp: new Date().toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      }),
                    },
                  ]);
                } else if (data.type === "error") {
                  appendAiMsg(`Error: ${data.message}`);
                }
              } catch (e) {
                console.error("Failed to parse stream data:", line, e);
              }
            }
          }
        }

        setIsAnalyzing(false);
      } catch (e: any) {
        setIsAnalyzing(false);
        appendAiMsg(`Video analysis error: ${e.message}`);
      }
    } else {
      appendAiMsg(
        `I received your ${fileType}: ${file.name}. Upload a video for environmental incident analysis!`,
      );
    }
  };

  const handleAgent4Confirm = async () => {
    setShowAgent4Dialog(false);
    setShowCallingPopup(true);

    try {
      const response = await fetch("/api/agent4_call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(agent4Summary),
      });

      if (!response.ok) throw new Error("Failed to initiate call");

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error("No response stream");

      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");

        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.trim() && line.startsWith("data: ")) {
            try {
              const jsonStr = line.slice(6).trim();
              if (!jsonStr) continue;

              const data = JSON.parse(jsonStr);
              console.log("Agent 4 stream data:", data);

              if (data.type === "thinking") {
                setMessages((prev) => [
                  ...prev,
                  {
                    type: "thinking",
                    message: data.message || "",
                    timestamp: new Date().toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    }),
                    thinking: {
                      agent: data.agent,
                      title: data.title,
                      status: data.status,
                      isOpen: true,
                    },
                  },
                ]);
              }
            } catch (e) {
              console.error("Failed to parse Agent 4 stream:", line, e);
            }
          }
        }
      }

      setTimeout(() => setShowCallingPopup(false), 5000);
    } catch (e: any) {
      setShowCallingPopup(false);
      appendAiMsg(`Call error: ${e.message}`);
    }
  };

  const handleFileUploadOld = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileUrl = URL.createObjectURL(file);
    const fileType = file.type.startsWith("image/")
      ? "image"
      : file.type.startsWith("video/")
        ? "video"
        : "file";

    appendUserMsg(`Uploaded ${file.name}`, {
      name: file.name,
      type: fileType,
      url: fileUrl,
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    if (fileType === "video") {
      try {
        appendAiMsg(`Analyzing video: ${file.name}... This may take a moment.`);

        const formData = new FormData();
        formData.append("video", file);

        const resp = await fetch("/api/analyze-video", {
          method: "POST",
          body: formData,
        });

        const data = await resp.json();

        if (!resp.ok) throw new Error(data.error || "Analysis failed");

        setMessages((prev) => [
          ...prev,
          {
            type: "ai",
            message: `Agent 1: Video Analyzer`,
            timestamp: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            analysis: {
              title: data.title || "Video Analysis",
              content: data.analysis || "No analysis available",
            },
          },
        ]);
      } catch (e: any) {
        appendAiMsg(`Video analysis error: ${e.message}`);
      }
    } else {
      appendAiMsg(
        `I received your ${fileType}: ${file.name}. I can help analyze images or videos for environmental issues!`,
      );
    }
  };

  const appendUserMsg = (
    txt: string,
    file?: { name: string; type: string; url: string },
  ) => {
    setMessages((prev) => [
      ...prev,
      {
        type: "user",
        message: txt,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        file,
      },
    ]);
  };

  const appendAiMsg = (txt: string) => {
    setMessages((prev) => [
      ...prev,
      {
        type: "ai",
        message: txt,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);
  };

  // Add scanning animation to map (Agent 2)
  const addScanningAnimation = () => {
    if (!map) return;

    // Remove existing scanning layer
    if (scanningLayer) {
      map.removeLayer(scanningLayer);
    }

    // Create pulsing circles animation with light green color
    const circle = L.circle([currentCenter.lat, currentCenter.lon], {
      radius: 100,
      color: "#10b981",
      fillColor: "#10b981",
      fillOpacity: 0.2,
      weight: 2,
      className: "scanning-pulse",
    }).addTo(map);

    setScanningLayer(circle);

    // Animate the circle expanding
    let currentRadius = 100;
    const maxRadius = 5000;
    const interval = setInterval(() => {
      currentRadius += 200;
      if (currentRadius > maxRadius) {
        currentRadius = 100;
      }
      circle.setRadius(currentRadius);
      circle.setStyle({
        fillOpacity: 0.3 - (currentRadius / maxRadius) * 0.25,
        opacity: 0.8 - (currentRadius / maxRadius) * 0.6,
      });
    }, 100);

    // Store interval for cleanup
    (circle as any).animationInterval = interval;

    // Auto-stop animation after 9 seconds
    const autoStopTimeout = setTimeout(() => {
      console.log("⏱️ 9 seconds elapsed - auto-stopping animation");
      removeScanningAnimation();
    }, 9000);

    // Store timeout for cleanup
    (circle as any).autoStopTimeout = autoStopTimeout;
  };

  // Remove scanning animation
  const removeScanningAnimation = () => {
    console.log(
      "🛑 Removing scanning animation, scanningLayer:",
      scanningLayer,
    );
    if (scanningLayer && map) {
      // Clear animation interval
      if ((scanningLayer as any).animationInterval) {
        console.log(
          "✅ Clearing interval:",
          (scanningLayer as any).animationInterval,
        );
        clearInterval((scanningLayer as any).animationInterval);
        (scanningLayer as any).animationInterval = null;
      }
      // Clear auto-stop timeout
      if ((scanningLayer as any).autoStopTimeout) {
        console.log("✅ Clearing auto-stop timeout");
        clearTimeout((scanningLayer as any).autoStopTimeout);
        (scanningLayer as any).autoStopTimeout = null;
      }
      try {
        map.removeLayer(scanningLayer);
        console.log("✅ Layer removed from map");
      } catch (e) {
        console.log("⚠️ Error removing layer:", e);
      }
      setScanningLayer(null);
      console.log("✅ Scanning animation fully removed");
    } else {
      console.log("⚠️ No scanning layer to remove");
    }
  };

  // Add facility markers to map (Agent 2 complete)
  const addFacilityMarkers = (facilities: any[]) => {
    if (!map || !facilities) return;

    // Remove existing facility markers
    if (facilitiesMarkers) {
      map.removeLayer(facilitiesMarkers);
    }

    const markersGroup = L.layerGroup();

    facilities.forEach((facility: any) => {
      // Create custom icon based on facility type
      let iconHtml = "📍";
      if (facility.type === "hospital") iconHtml = "🏥";
      else if (facility.type === "fire_station") iconHtml = "🚒";
      else if (facility.type === "police_station") iconHtml = "👮";
      else if (facility.type === "pharmacy") iconHtml = "💊";

      const customIcon = L.divIcon({
        html: `<div style="font-size: 24px; text-align: center;">${iconHtml}</div>`,
        className: "custom-marker",
        iconSize: [30, 30],
        iconAnchor: [15, 30],
      });

      // Approximate location (in real app, you'd have actual coordinates)
      // For demo, placing markers around the center
      const angle = Math.random() * 2 * Math.PI;
      const distance = (facility.distance_km || 2) / 111; // rough km to degrees
      const lat = currentCenter.lat + distance * Math.cos(angle);
      const lon = currentCenter.lon + distance * Math.sin(angle);

      const marker = L.marker([lat, lon], { icon: customIcon }).bindPopup(`
          <div class="p-2">
            <b>${facility.name}</b><br/>
            Type: ${facility.type}<br/>
            Distance: ${facility.distance_km} km
          </div>
        `);

      marker.addTo(markersGroup);
    });

    markersGroup.addTo(map);
    setFacilitiesMarkers(markersGroup);

    // Fit map bounds to show all markers
    const layers = markersGroup.getLayers();
    if (layers.length > 0) {
      const bounds = L.featureGroup(layers).getBounds();
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
    }
  };

  // Helper function to format JSON data into readable text
  const formatAgentData = (data: any, agentName: string): string => {
    if (!data) return "";

    let formatted = "";

    // Agent 1 formatting
    if (agentName.includes("Agent 1")) {
      if (data.scene_description)
        formatted += `📝 **Scene**: ${data.scene_description}\n\n`;
      if (data.risk_assessment)
        formatted += `⚠️ **Risk Level**: ${data.risk_assessment}\n\n`;
      if (data.event_category)
        formatted += `📋 **Category**: ${data.event_category}\n\n`;
      if (data.department)
        formatted += `🏢 **Department**: ${data.department}\n\n`;
      if (data.immediate_steps) {
        formatted += `🚨 **Immediate Steps**:\n`;
        if (Array.isArray(data.immediate_steps)) {
          data.immediate_steps.forEach((step: string, idx: number) => {
            formatted += `${idx + 1}. ${step}\n`;
          });
        } else {
          formatted += `• ${data.immediate_steps}\n`;
        }
        formatted += "\n";
      }
      if (data.additional_notes)
        formatted += `📌 **Notes**: ${data.additional_notes}`;
    }

    // Agent 2 formatting
    else if (agentName.includes("Agent 2")) {
      if (data.nearby_places && Array.isArray(data.nearby_places)) {
        formatted += `📍 **Nearby Emergency Facilities**:\n\n`;
        data.nearby_places.forEach((place: any, idx: number) => {
          formatted += `${idx + 1}. **${place.name || "Unknown"}**\n`;
          formatted += `   Type: ${place.type || "N/A"}\n`;
          formatted += `   Distance: ${place.distance_km || "N/A"} km\n\n`;
        });
      }
    }

    // Agent 3 formatting
    else if (agentName.includes("Agent 3")) {
      if (data.analysis_summary && Array.isArray(data.analysis_summary)) {
        formatted += `📊 **Analysis Summary**:\n`;
        data.analysis_summary.forEach((item: string, idx: number) => {
          formatted += `• ${item}\n`;
        });
        formatted += "\n";
      }
      if (data.recommended_actions && Array.isArray(data.recommended_actions)) {
        formatted += `🎯 **Recommended Actions**:\n\n`;
        data.recommended_actions.forEach((action: any, idx: number) => {
          formatted += `**${idx + 1}. ${action.title}**\n`;
          formatted += `   Priority: ${action.priority}\n`;
          formatted += `   Lead: ${action.lead}\n`;
          formatted += `   Rationale: ${action.rationale}\n`;
          if (action.estimated_resources) {
            formatted += `   Resources: ${action.estimated_resources}\n`;
          }
          formatted += "\n";
        });
      }
    }

    return formatted || JSON.stringify(data, null, 2);
  };

  return (
    <div className="flex h-[calc(100vh-73px)]">
      {/* Map View */}
      <div className="flex-1 w-[70%] relative">
        <div ref={mapRef} className="w-full h-full" />
      </div>

      {/* Sidebar */}
      <div className="w-[30%] border-l border-border bg-card flex flex-col">
        <div className="p-4 border-b border-border">
          <h2 className="font-semibold text-lg"> Live Map Agent</h2>
          <p className="text-xs text-muted-foreground">
            Real-time route info planning & search
          </p>

          {/* Toggle between Chat and Filters */}
          <div className="mt-4 flex items-center justify-between bg-muted/50 rounded-lg p-2">
            <div className="flex items-center gap-2">
              <MapIcon
                className={`h-4 w-4 ${!sidebarShowChat ? "text-primary" : "text-muted-foreground"}`}
              />
              <span className="text-sm font-medium">Filters</span>
            </div>
            <Switch
              checked={sidebarShowChat}
              onCheckedChange={setSidebarShowChat}
              aria-label="Toggle between chat and filters"
            />
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Chat</span>
              <MessageSquare
                className={`h-4 w-4 ${sidebarShowChat ? "text-primary" : "text-muted-foreground"}`}
              />
            </div>
          </div>
        </div>

        <ScrollArea className="flex-1">
          {!sidebarShowChat ? (
            // Filter View
            <div className="p-4 space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Location</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Input
                    placeholder="Place or lat,lon"
                    value={placeInput}
                    onChange={(e) => setPlaceInput(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSearchPlace()}
                    data-testid="input-place"
                  />
                  <div className="flex gap-2">
                    <Button
                      onClick={handleSearchPlace}
                      className="flex-1"
                      size="sm"
                      data-testid="button-search"
                    >
                      <MapPin className="h-4 w-4 mr-2" />
                      Search
                    </Button>
                    <Button
                      onClick={handleDetectLocation}
                      variant="outline"
                      className="flex-1"
                      size="sm"
                      data-testid="button-detect"
                    >
                      📍 Detect
                    </Button>
                  </div>
                  {status && (
                    <p className="text-xs text-muted-foreground">{status}</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">
                    Multi-Category Selection
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="space-y-1">
                    <label className="text-xs text-muted-foreground">
                      Click to add categories (in order)
                    </label>
                    <div className="flex gap-2">
                      <Select value={category} onValueChange={setCategory}>
                        <SelectTrigger
                          data-testid="select-category"
                          className="flex-1"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="hotel">🏨 Hotel</SelectItem>
                          <SelectItem value="theatre">🎭 Theatre</SelectItem>
                          <SelectItem value="park">🌳 Park</SelectItem>
                          <SelectItem value="restaurant">
                            🍽️ Restaurant
                          </SelectItem>
                          <SelectItem value="hospital">🏥 Hospital</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button
                        onClick={handleCategoryClick}
                        variant="outline"
                        size="sm"
                      >
                        {selectedCategories.find((c) => c.category === category)
                          ? "Remove"
                          : "Add"}
                      </Button>
                    </div>
                  </div>

                  {selectedCategories.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs text-muted-foreground">
                          Selected Route
                        </label>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={clearAllCategories}
                        >
                          Clear All
                        </Button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {selectedCategories
                          .sort((a, b) => a.order - b.order)
                          .map((cat) => (
                            <Badge
                              key={cat.category}
                              variant="secondary"
                              className="flex items-center gap-1"
                            >
                              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                                {cat.order}
                              </span>
                              <span>{cat.icon}</span>
                              <span className="capitalize">{cat.category}</span>
                              <button
                                onClick={() => removeCategory(cat.category)}
                                className="ml-1 hover:text-destructive"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-xs text-muted-foreground">
                      Radius (km)
                    </label>
                    <Select value={radius} onValueChange={setRadius}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 km</SelectItem>
                        <SelectItem value="2">2 km</SelectItem>
                        <SelectItem value="5">5 km</SelectItem>
                        <SelectItem value="10">10 km</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    onClick={handleFindNearby}
                    className="w-full"
                    disabled={loading}
                    data-testid="button-find-nearby"
                  >
                    Find Nearby
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Route Planner</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button
                    onClick={handleAutoPlan}
                    className={`w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-semibold transition-all ${selectedCategories.length > 0 ? "animate-pulse shadow-lg shadow-emerald-500/50" : ""}`}
                    disabled={loading || selectedCategories.length === 0}
                    data-testid="button-auto-plan"
                  >
                    {loading ? (
                      <>
                        <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Planning Routes...
                      </>
                    ) : (
                      <>
                        🌱 Eco Route Plan{" "}
                        {selectedCategories.length > 0 &&
                          `(${selectedCategories.length} stops)`}
                      </>
                    )}
                  </Button>
                  <div className="flex gap-2">
                    <Button
                      onClick={() =>
                        lastPlannerResponse &&
                        showCombinedRoute(lastPlannerResponse.legs, "eco")
                      }
                      variant="outline"
                      size="sm"
                      className="flex-1 border-green-500 text-green-700 hover:bg-green-50"
                      disabled={!lastPlannerResponse}
                      data-testid="button-show-eco"
                    >
                      🌱 Eco Route
                    </Button>
                  </div>
                  {plannerSummary && (
                    <p className="text-xs text-muted-foreground font-medium">
                      {plannerSummary}
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          ) : (
            // Chat View in Sidebar - Full Featured
            <div className="flex flex-col h-[calc(100vh-200px)]">
              <div className="flex-1 space-y-3 overflow-auto p-2">
                {messages.map((msg, idx) => {
                  if (msg.type === "agent4_confirm") {
                    console.log(
                      `Rendering agent4_confirm in sidebar at index ${idx}:`,
                      msg,
                    );
                  }
                  return (
                    <div key={idx}>
                      {/* Agent Accordions (1, 2, 3) */}
                      {msg.type === "thinking" && msg.thinking && (
                        <div className="mb-2">
                          <Accordion
                            type="single"
                            collapsible
                            defaultValue={`item-${idx}`}
                          >
                            <AccordionItem
                              value={`item-${idx}`}
                              className="border rounded-lg bg-gradient-to-r from-blue-50/50 to-purple-50/50 dark:from-blue-950/20 dark:to-purple-950/20 shadow-sm"
                            >
                              <AccordionTrigger className="px-3 py-2 hover:no-underline">
                                <div className="flex items-center gap-2 w-full">
                                  {msg.thinking.status === "running" && (
                                    <div className="relative">
                                      <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
                                      <div className="absolute inset-0 h-4 w-4 rounded-full bg-blue-400/30 animate-ping"></div>
                                    </div>
                                  )}
                                  {msg.thinking.status === "success" && (
                                    <div className="relative flex items-center justify-center">
                                      <div className="h-2.5 w-2.5 rounded-full bg-green-500 animate-pulse"></div>
                                      <div className="absolute h-4 w-4 rounded-full border-2 border-green-500"></div>
                                    </div>
                                  )}
                                  {msg.thinking.status === "error" && (
                                    <div className="h-4 w-4 rounded-full bg-red-500 flex items-center justify-center">
                                      <X className="h-3 w-3 text-white" />
                                    </div>
                                  )}
                                  <div className="flex-1 text-left">
                                    <p className="text-xs font-semibold text-foreground">
                                      {msg.thinking.agent}
                                    </p>
                                    <p className="text-[10px] text-muted-foreground">
                                      {msg.thinking.title}
                                      {msg.thinking.status === "running" && (
                                        <span className="inline-flex items-center gap-1 ml-2">
                                          <span
                                            className="h-1 w-1 rounded-full bg-blue-500 animate-bounce"
                                            style={{ animationDelay: "0s" }}
                                          ></span>
                                          <span
                                            className="h-1 w-1 rounded-full bg-blue-500 animate-bounce"
                                            style={{ animationDelay: "0.1s" }}
                                          ></span>
                                          <span
                                            className="h-1 w-1 rounded-full bg-blue-500 animate-bounce"
                                            style={{ animationDelay: "0.2s" }}
                                          ></span>
                                        </span>
                                      )}
                                    </p>
                                  </div>
                                </div>
                              </AccordionTrigger>
                              <AccordionContent className="px-3 pb-3 pt-1">
                                <div className="bg-white/50 dark:bg-gray-900/50 rounded-md p-2 border border-border/50">
                                  <p className="text-xs text-foreground/80 leading-relaxed">
                                    {msg.message}
                                  </p>
                                  <p className="text-[9px] opacity-60 mt-1">
                                    {msg.timestamp}
                                  </p>
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          </Accordion>
                        </div>
                      )}

                      {/* Agent 4 Confirmation with Yes/No Buttons */}
                      {msg.type === "agent4_confirm" && (
                        <div className="mb-2">
                          <div className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-950/30 dark:to-red-950/30 rounded-lg p-3 border-2 border-orange-300 dark:border-orange-700 shadow-lg">
                            <div className="flex items-start gap-2 mb-3">
                              <div className="relative">
                                <Phone className="h-5 w-5 text-orange-600 dark:text-orange-400 animate-pulse" />
                                <div className="absolute -top-1 -right-1 h-2.5 w-2.5 bg-red-500 rounded-full animate-ping"></div>
                              </div>
                              <div className="flex-1">
                                <p className="text-xs font-semibold text-foreground mb-0.5">
                                  {msg.message}
                                </p>
                                <p className="text-[9px] text-muted-foreground">
                                  {msg.timestamp}
                                </p>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                onClick={() => {
                                  handleAgent4Confirm();
                                  setMessages((prev) =>
                                    prev.map((m) =>
                                      m === msg
                                        ? {
                                            ...m,
                                            type: "ai" as const,
                                            message: "Calling authorities...",
                                          }
                                        : m,
                                    ),
                                  );
                                }}
                                size="sm"
                                className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold text-xs h-8"
                              >
                                <Phone className="mr-1 h-3 w-3" />
                                Yes, Alert
                              </Button>
                              <Button
                                onClick={() => {
                                  setMessages((prev) =>
                                    prev.map((m) =>
                                      m === msg
                                        ? {
                                            ...m,
                                            type: "ai" as const,
                                            message:
                                              "Thank you for reporting the incident. Emergency alert cancelled. Stay safe!",
                                          }
                                        : m,
                                    ),
                                  );
                                }}
                                variant="outline"
                                size="sm"
                                className="flex-1 border-2 font-semibold text-xs h-8"
                              >
                                <PhoneOff className="mr-1 h-3 w-3" />
                                No, Cancel
                              </Button>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Regular User/AI Messages */}
                      {(msg.type === "user" || msg.type === "ai") && (
                        <div
                          className={`flex ${msg.type === "user" ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`rounded-lg p-3 max-w-[85%] ${msg.type === "user" ? "bg-primary text-primary-foreground" : "bg-card border border-border"}`}
                          >
                            <p className="text-xs">{msg.message}</p>
                            {msg.file && (
                              <div className="mt-2">
                                {msg.file.type === "image" && (
                                  <img
                                    src={msg.file.url}
                                    alt={msg.file.name}
                                    className="rounded-md max-w-full max-h-32 object-cover"
                                  />
                                )}
                                {msg.file.type === "video" && (
                                  <video
                                    src={msg.file.url}
                                    controls
                                    className="rounded-md max-w-full max-h-32"
                                  />
                                )}
                              </div>
                            )}
                            {msg.agentData && (
                              <div className="mt-2 text-[10px] bg-muted/30 rounded p-2 leading-relaxed">
                                <div className="whitespace-pre-wrap text-[10px]">
                                  {formatAgentData(msg.agentData, msg.message)
                                    .split("\n")
                                    .map((line, idx) => {
                                      const isBold = line.includes("**");
                                      if (isBold) {
                                        const text = line.replace(/\*\*/g, "");
                                        return (
                                          <div
                                            key={idx}
                                            className="font-semibold text-foreground"
                                          >
                                            {text}
                                          </div>
                                        );
                                      }
                                      return line ? (
                                        <div key={idx}>{line}</div>
                                      ) : (
                                        <div key={idx} className="h-1"></div>
                                      );
                                    })}
                                </div>
                              </div>
                            )}
                            {msg.analysis && (
                              <Collapsible className="mt-2">
                                <CollapsibleTrigger className="flex items-center gap-2 text-xs font-medium hover:underline">
                                  <ChevronRight className="h-3 w-3" />
                                  {msg.analysis.title}
                                </CollapsibleTrigger>
                                <CollapsibleContent className="mt-2 p-2 bg-muted/50 rounded text-xs">
                                  {msg.analysis.content}
                                </CollapsibleContent>
                              </Collapsible>
                            )}
                            <p className="text-[10px] opacity-60 mt-2">
                              {msg.timestamp}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Fixed Input Box at Bottom */}
              <div className="border-t border-border pt-3 pb-3 px-3 bg-background">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept="image/*,video/*"
                  className="hidden"
                />
                <div className="flex gap-2">
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={handleVoiceInput}
                    className={`h-9 w-9 ${isRecording ? "bg-red-500 text-white" : ""}`}
                    title="Voice input"
                  >
                    <Mic className="h-4 w-4" />
                  </Button>
                  <Input
                    placeholder="Type your message..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSendChat()}
                    className="flex-1 h-9 text-xs"
                  />
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    title="Upload photo/video"
                    className="h-9 w-9"
                  >
                    <Upload className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon"
                    onClick={handleSendChat}
                    className="h-9 w-9"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Agent 4 Confirmation Dialog */}
      <Dialog open={showAgent4Dialog} onOpenChange={setShowAgent4Dialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Emergency Alert Confirmation</DialogTitle>
            <DialogDescription>
              The system has analyzed the incident and prepared recommendations.
              Do you want to alert the authorities via voice call?
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center space-x-2">
            <div className="grid flex-1 gap-2">
              <p className="text-sm text-muted-foreground">
                This will initiate an AI-powered voice call to emergency
                services with the incident details and recommended actions.
              </p>
            </div>
          </div>
          <DialogFooter className="sm:justify-start">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowAgent4Dialog(false)}
            >
              No, Cancel
            </Button>
            <Button
              type="button"
              onClick={handleAgent4Confirm}
              className="bg-green-600 hover:bg-green-700"
            >
              <Phone className="mr-2 h-4 w-4" />
              Yes, Alert Authorities
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Calling Popup */}
      <Dialog open={showCallingPopup} onOpenChange={setShowCallingPopup}>
        <DialogContent className="sm:max-w-sm">
          <div className="flex flex-col items-center justify-center space-y-4 py-8">
            <div className="relative">
              <div className="h-24 w-24 rounded-full bg-blue-500 flex items-center justify-center animate-pulse">
                <Phone className="h-12 w-12 text-white" />
              </div>
              <div className="absolute inset-0 rounded-full bg-blue-400 animate-ping opacity-25"></div>
            </div>
            <div className="text-center">
              <h3 className="text-lg font-semibold">Calling Authority...</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Emergency Services
              </p>
              <div className="flex items-center justify-center gap-1 mt-2">
                <div className="h-2 w-2 rounded-full bg-blue-500 animate-bounce"></div>
                <div
                  className="h-2 w-2 rounded-full bg-blue-500 animate-bounce"
                  style={{ animationDelay: "0.1s" }}
                ></div>
                <div
                  className="h-2 w-2 rounded-full bg-blue-500 animate-bounce"
                  style={{ animationDelay: "0.2s" }}
                ></div>
              </div>
            </div>
            <Button
              variant="destructive"
              onClick={() => setShowCallingPopup(false)}
              className="mt-4"
            >
              <PhoneOff className="mr-2 h-4 w-4" />
              End Call
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
