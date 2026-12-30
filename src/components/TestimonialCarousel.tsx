
import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Star, Quote } from 'lucide-react';
import { Button } from './ui/button';

const TestimonialCarousel = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const testimonials = [
    {
      name: "Alex Chen",
      role: "Community Manager",
      server: "TechHub Discord",
      content: "Bravers completely transformed our server security. We've prevented over 50 raid attempts in the past month alone. The AI detection is incredibly accurate.",
      rating: 5,
      avatar: "AC"
    },
    {
      name: "Sarah Johnson",
      role: "Server Administrator",
      server: "Gaming Central",
      content: "The real-time threat detection is phenomenal. Bravers caught and stopped a coordinated attack that would have destroyed our community of 10K+ members.",
      rating: 5,
      avatar: "SJ"
    },
    {
      name: "Mike Rodriguez",
      role: "Discord Moderator",
      server: "Developer Community",
      content: "Implementation was seamless, and the advanced features like behavioral analysis have made moderation so much easier. Best investment we've made.",
      rating: 5,
      avatar: "MR"
    },
    {
      name: "David Park",
      role: "Owner",
      server: "Anime Nexus • 24K members",
      content: "We migrated from two other bots to Bravers and never looked back. The antinuke caught a rogue admin within seconds and rolled everything back. Response time feels instant.",
      rating: 5,
      avatar: "DP"
    },
    {
      name: "Lena Müller",
      role: "Head Moderator",
      server: "Crypto Traders Hub",
      content: "Setup took less than five minutes. The automod filters spam and scam links better than anything we've tried. Our mod team's workload dropped by half.",
      rating: 5,
      avatar: "LM"
    },
    {
      name: "Tunde Adeyemi",
      role: "Founder",
      server: "Esports Arena • 50K members",
      content: "Bravers handles our 50K member server without a single hiccup. The giveaway and welcomer systems are clean and reliable. Honestly the best free bot out there.",
      rating: 5,
      avatar: "TA"
    },
    {
      name: "Priya Sharma",
      role: "Community Lead",
      server: "Study Together",
      content: "What sold me was the support team - they actually respond. The dashboard is intuitive and the protection has been flawless for over six months now.",
      rating: 5,
      avatar: "PS"
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  return (
    <section className="py-12 md:py-16 px-4 bg-gradient-to-r from-branding-dark/50 to-branding-darker/50">
      <div className="container mx-auto">
        <div className="text-center mb-8 md:mb-10">
          <h2 className="text-2xl md:text-3xl font-bold mb-3">
            Trusted by <span className="text-gradient-purple">Elite Communities</span>
          </h2>
          <p className="text-base md:text-lg text-gray-300 max-w-2xl mx-auto">
            See what Discord server administrators are saying about Bravers
          </p>
        </div>

        <div className="relative max-w-4xl mx-auto">
          <div className="glass-card p-6 md:p-8 lg:p-10 border-branding-purple/30 relative overflow-hidden">
            <Quote className="absolute top-4 left-4 md:top-6 md:left-6 h-8 w-8 md:h-10 md:w-10 text-branding-purple/20" />
            
            <div className="relative z-10">
              <div className="flex items-center mb-3">
                {[...Array(testimonials[currentIndex].rating)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 text-yellow-500 fill-current" />
                ))}
              </div>
              
              <blockquote className="text-base md:text-lg lg:text-xl text-gray-200 mb-6 leading-relaxed">
                "{testimonials[currentIndex].content}"
              </blockquote>
              
              <div className="flex items-center">
                <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-r from-branding-red to-branding-purple rounded-full flex items-center justify-center text-white font-bold mr-3 text-sm md:text-base">
                  {testimonials[currentIndex].avatar}
                </div>
                <div>
                  <div className="text-white font-semibold text-sm md:text-base">
                    {testimonials[currentIndex].name}
                  </div>
                  <div className="text-gray-400 text-xs md:text-sm">
                    {testimonials[currentIndex].role} • {testimonials[currentIndex].server}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center mt-4 md:mt-6">
            <Button
              variant="outline"
              size="sm"
              onClick={goToPrevious}
              className="border-branding-purple/30 text-white hover:bg-branding-purple/10 h-8 w-8 p-0"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            <div className="flex space-x-1.5 md:space-x-2">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  className={`w-2 h-2 md:w-2.5 md:h-2.5 rounded-full transition-colors ${
                    index === currentIndex ? 'bg-branding-purple' : 'bg-gray-500'
                  }`}
                  onClick={() => setCurrentIndex(index)}
                />
              ))}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={goToNext}
              className="border-branding-purple/30 text-white hover:bg-branding-purple/10 h-8 w-8 p-0"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialCarousel;
