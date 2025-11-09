import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  MapPin,
  Leaf,
  Route,
  MessageSquare,
  BarChart3,
  AlertTriangle,
  ArrowRight,
  Zap,
  Globe,
  TrendingDown,
  Navigation,
  Brain,
  Bot,
  Users,
} from "lucide-react";

export default function Landing() {
  const features = [
    {
      id: 1,
      icon: <MapPin className="w-12 h-12 text-emerald-500" />,
      title: "Smart Live Map",
      subtitle: "Hero Feature",
      description:
        "Interactive map with AI superpowers - auto-detect location, smooth animations, live traffic visualization, and multi-stop planning.",
      highlights: [
        "🔍 Auto-detect GPS location",
        "🎯 Smooth zoom animations",
        "🏨 Place icons with emojis",
        "📍 Animated scanning pulse",
        "🚦 Live traffic visualization",
        "🗺️ Multi-stop planning",
      ],
      color: "from-emerald-500 to-teal-600",
      bgGradient: "from-emerald-50 to-teal-50",
    },
    {
      id: 2,
      icon: <Leaf className="w-12 h-12 text-green-500" />,
      title: "Eco Route Planner",
      subtitle: "AI-Powered",
      description:
        "Move around the city while saving carbon with intelligent route comparison and carbon footprint analysis.",
      highlights: [
        "🌱 Eco Route (Green)",
        "🏭 Heavy Carbon Route (Red)",
        "📊 Carbon footprint comparison",
        "📏 Distance & CO₂ saved",
        "🛣️ Multi-stop navigation",
        "🧭 Turn-by-turn instructions",
      ],
      color: "from-green-500 to-lime-600",
      bgGradient: "from-green-50 to-lime-50",
    },

    {
      id: 4,
      icon: <MessageSquare className="w-12 h-12 text-purple-500" />,
      title: "AI Chat Agent with Smart Video Analysis",
      subtitle: "Intelligent Assistant",
      description:
        "Upload videos/images of environmental hazards, get instant AI analysis with location intelligence, emergency recommendations, and automated authority alerts via Twilio.",
      highlights: [
        "📹 Real-time video/image analysis",
        "🔥 Hazard detection (fire, flood, waterlogging)",
        "📍 Auto-location detection & mapping",
        "🤖 4 AI agents working together",
        "📞 Automated Twilio calls to authorities",
        "💡 Emergency response recommendations",
      ],
      color: "from-purple-500 to-pink-600",
      bgGradient: "from-purple-50 to-pink-50",
    },
    {
      id: 5,
      icon: <BarChart3 className="w-12 h-12 text-orange-500" />,
      title: "Carbon Dashboard",
      subtitle: "Inside Page",
      description:
        "Track your environmental impact with animated charts, progress meters, and achievement badges.",
      highlights: [
        "💚 Total Carbon Saved",
        "📈 Monthly Carbon Score",
        "🚗 Eco Trips Completed",
        "🚫 Heavy Routes Avoided",
        "📊 Carbon Impact Chart",
        "🏆 Earth Rank Badge",
      ],
      color: "from-orange-500 to-red-600",
      bgGradient: "from-orange-50 to-red-50",
    },
    {
      id: 6,
      icon: <AlertTriangle className="w-12 h-12 text-red-500" />,
      title: "AI Call-to-Action: Twilio Integration",
      subtitle: "Emergency Response",
      description:
        "Game-changing feature: AI analyzes emergency situations and automatically triggers voice calls to authorities via Twilio, saving critical response time during disasters.",
      highlights: [
        "📞 Automated emergency calls via Twilio",
        "🚨 Instant authority notification",
        "🤖 AI-powered incident classification",
        "📍 Precise location sharing",
        "⚡ Real-time emergency response",
        "✅ User confirmation before calling",
      ],
      color: "from-red-500 to-rose-600",
      bgGradient: "from-red-50 to-rose-50",
    },
    {
      id: 7,
      icon: <Users className="w-12 h-12 text-cyan-500" />,
      title: "Community Feed",
      subtitle: "Social Impact",
      description:
        "Connect with your community, share environmental insights, view incident reports, and collaborate for a greener future.",
      highlights: [
        "👥 Community posts",
        "📰 Incident updates",
        "💬 Discussions & comments",
        "🌍 Environmental insights",
        "🤝 Collaborative action",
        "📊 Impact tracking",
      ],
      color: "from-cyan-500 to-blue-600",
      bgGradient: "from-cyan-50 to-blue-50",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 text-white">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iMC41IiBvcGFjaXR5PSIwLjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-20"></div>

        <div className="relative container mx-auto px-6 py-20">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Left: Hero Content */}
            <div className="flex flex-col text-center md:text-left space-y-6">
              {/* Logo & Title */}
              <div className="space-y-2">
                <div className="flex items-center justify-center md:justify-start gap-3 mb-4">
                  <Globe className="w-16 h-16 text-white animate-pulse" />
                </div>
                <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
                  AURA.AI
                </h1>
                <p className="text-xl md:text-2xl font-light text-blue-100">
                  AI for Urban Resilience & Adaptation
                </p>
              </div>

              {/* Tagline */}
              <p className="text-lg md:text-xl text-white/90 leading-relaxed">
                Intelligent environmental monitoring, eco-routing, and incident
                reporting powered by cutting-edge AI technology.
              </p>

              {/* Credits */}
              <div className="flex flex-col items-center md:items-start gap-2 text-sm text-white/80 pt-2">
                <p className="font-semibold text-lg">By Team FDRK</p>
                <p className="flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  Powered by Replit x Polaris
                </p>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Link href="/live-map-planner">
                  <Button
                    size="lg"
                    className="w-full sm:w-auto bg-white text-blue-600 hover:bg-blue-50 px-8 py-6 text-lg font-semibold shadow-xl hover:shadow-2xl transition-all"
                  >
                    Launch Smart Map
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <Link href="/dashboard">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full sm:w-auto border-white text-white hover:bg-white/20 px-8 py-6 text-lg font-semibold"
                  >
                    View Dashboard
                    <BarChart3 className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right: Product Demo Video */}
            <div className="flex items-center justify-center">
              <div className="w-full max-w-lg">
                <div className="relative rounded-2xl overflow-hidden shadow-2xl border-4 border-white/20 hover:border-white/40 transition-all duration-300 transform hover:scale-105">
                  <div className="aspect-video bg-gradient-to-br from-purple-900 to-blue-900">
                    <iframe
                      className="w-full h-full"
                      src="https://www.youtube.com/embed/dQw4w9WgXcQ"
                      title="AURA.AI Product Demo"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                    <p className="text-white text-sm font-semibold">
                      🎥 Watch Product Demo
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Animated wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg
            className="w-full h-24"
            viewBox="0 0 1440 100"
            preserveAspectRatio="none"
          >
            <path
              fill="rgb(248, 250, 252)"
              d="M0,50 C240,80 480,20 720,50 C960,80 1200,20 1440,50 L1440,100 L0,100 Z"
            />
          </svg>
        </div>
      </div>

      {/* SDG Goal 9 Section */}
      <div className="bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 text-white py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iMC41IiBvcGFjaXR5PSIwLjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-20"></div>

        <div className="relative container mx-auto px-6">
          <div className="max-w-5xl mx-auto">
            {/* Badge */}
            <div className="flex justify-center mb-8">
              <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-full px-6 py-3 border border-white/20">
                <Globe className="w-6 h-6 text-white" />
                <span className="font-semibold text-lg">
                  United Nations SDG Goal 9
                </span>
              </div>
            </div>

            {/* Title */}
            <h2 className="text-4xl md:text-5xl font-bold text-center mb-6">
              Building Smart, Resilient, Sustainable Cities
            </h2>
            <p className="text-xl text-center text-blue-100 mb-12 max-w-3xl mx-auto">
              Supporting{" "}
              <strong>Industry, Innovation, and Infrastructure</strong> through
              AI-powered urban mobility solutions
            </p>

            {/* Key Features Grid */}
            <div className="grid md:grid-cols-3 gap-6 mb-12">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mb-4">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">AI Innovation</h3>
                <p className="text-sm text-blue-100">
                  Real-time mapping, geolocation, and environmental analytics
                  for smarter cities
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mb-4">
                  <TrendingDown className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Carbon Reduction</h3>
                <p className="text-sm text-blue-100">
                  Cut emissions, reduce traffic load, and promote efficient
                  urban mobility
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mb-4">
                  <MapPin className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Urban Planning</h3>
                <p className="text-sm text-blue-100">
                  Strengthen city infrastructure with data-driven insights and
                  sustainable solutions
                </p>
              </div>
            </div>

            {/* UN 2030 Message */}
            <div className="text-center bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
              <p className="text-lg text-blue-50 mb-3">
                <strong>UN 2030 Agenda for Sustainable Development</strong>
              </p>
              <p className="text-base text-blue-100">
                A universal call to action to end poverty, protect the planet,
                and ensure peace and prosperity for all people by 2030
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Platform Features
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Seven powerful tools working together to create smarter, greener,
            safer cities
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card
              key={feature.id}
              className={`group hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 border-2 hover:border-transparent bg-gradient-to-br ${feature.bgGradient}`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardContent className="p-8">
                {/* Icon & Title */}
                <div className="mb-6">
                  <div
                    className={`inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br ${feature.color} shadow-lg mb-4 group-hover:scale-110 transition-transform`}
                  >
                    {feature.icon}
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-1">
                    {feature.title}
                  </h3>
                  <p
                    className={`text-sm font-semibold bg-gradient-to-r ${feature.color} bg-clip-text text-transparent`}
                  >
                    {feature.subtitle}
                  </p>
                </div>

                {/* Description */}
                <p className="text-gray-700 mb-6 leading-relaxed">
                  {feature.description}
                </p>

                {/* Highlights */}
                <ul className="space-y-2">
                  {feature.highlights.map((highlight, idx) => (
                    <li
                      key={idx}
                      className="flex items-start text-sm text-gray-600"
                    >
                      <span className="mr-2 mt-0.5">✓</span>
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Technology Stack Section */}
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 text-white py-20">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Powered By Advanced AI</h2>
            <p className="text-xl text-gray-300">
              Built with cutting-edge technology
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            <div className="flex flex-col items-center text-center">
              <Brain className="w-12 h-12 text-purple-400 mb-3" />
              <h3 className="font-semibold mb-2">Google Gemini 2.0</h3>
              <p className="text-sm text-gray-400">AI Video Analysis</p>
            </div>
            <div className="flex flex-col items-center text-center">
              <Navigation className="w-12 h-12 text-blue-400 mb-3" />
              <h3 className="font-semibold mb-2">OpenRouteService</h3>
              <p className="text-sm text-gray-400">Smart Routing</p>
            </div>
            <div className="flex flex-col items-center text-center">
              <TrendingDown className="w-12 h-12 text-green-400 mb-3" />
              <h3 className="font-semibold mb-2">Carbon Analytics</h3>
              <p className="text-sm text-gray-400">CO₂ Tracking</p>
            </div>
            <div className="flex flex-col items-center text-center">
              <Bot className="w-12 h-12 text-red-400 mb-3" />
              <h3 className="font-semibold mb-2">Autonomous Agent</h3>
              <p className="text-sm text-gray-400">Intelligent Automation</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8">
        <div className="container mx-auto px-6 text-center">
          <p className="text-sm">
            © 2025 AURA.AI - AI for Urban Resilience & Adaptation
          </p>
          <p className="text-xs mt-2">
            By Team FDRK | Powered by Replit x Polaris
          </p>
        </div>
      </footer>
    </div>
  );
}
