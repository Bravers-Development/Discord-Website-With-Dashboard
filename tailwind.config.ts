
import type { Config } from "tailwindcss";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				branding: {
					red: '#ff0033',
					brightRed: '#ff1a40',
					darkRed: '#cc0029',
					dark: '#0d0912',
					darker: '#060309',
					purple: '#9933ff',
					'light-purple': '#b366ff',
					blue: '#3355ff', 
					'light-blue': '#668cff',
					cyan: '#33ccff',
					navy: '#06071a',
					'dark-blue': '#03050f',
					electric: '#9933ff',
					violet: '#6633cc',
				}
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			keyframes: {
				'accordion-down': {
					from: {
						height: '0'
					},
					to: {
						height: 'var(--radix-accordion-content-height)'
					}
				},
				'accordion-up': {
					from: {
						height: 'var(--radix-accordion-content-height)'
					},
					to: {
						height: '0'
					}
				},
				'float': {
					'0%, 100%': { transform: 'translateY(0)' },
					'50%': { transform: 'translateY(-10px)' }
				},
				'pulse-light': {
					'0%, 100%': { opacity: '1' },
					'50%': { opacity: '0.7' }
				},
				'lightning-flash': {
					'0%, 100%': { opacity: '0.1' },
					'50%': { opacity: '0.9' }
				},
				'circuit-glow': {
					'0%, 100%': { filter: 'drop-shadow(0 0 2px rgba(255, 0, 51, 0.3))' },
					'50%': { filter: 'drop-shadow(0 0 5px rgba(153, 51, 255, 0.6))' }
				},
				'cyber-scan': {
					'0%': { transform: 'translateY(-100%)' },
					'100%': { transform: 'translateY(100%)' }
				},
				'digital-flicker': {
					'0%, 100%': { opacity: '1' },
					'92%': { opacity: '1' },
					'93%': { opacity: '0.3' },
					'94%': { opacity: '1' },
					'95%': { opacity: '0.4' },
					'96%': { opacity: '1' },
					'97%': { opacity: '0.7' },
					'98%': { opacity: '1' },
					'99%': { opacity: '0.5' }
				},
				'energy-pulse': {
					'0%, 100%': { transform: 'scale(1)', opacity: '0.7' },
					'50%': { transform: 'scale(1.05)', opacity: '1' }
				},
				'spin-slow': {
					from: { transform: 'rotate(0deg)' },
					to: { transform: 'rotate(360deg)' }
				},
				'gradient-x': {
					'0%, 100%': { 'background-size': '200% 200%', 'background-position': 'left center' },
					'50%': { 'background-size': '200% 200%', 'background-position': 'right center' }
				},
				'fade-in': {
					'0%': { opacity: '0', transform: 'translateY(20px)' },
					'100%': { opacity: '1', transform: 'translateY(0)' }
				},
				'scale-in': {
					'0%': { opacity: '0', transform: 'scale(0.9)' },
					'100%': { opacity: '1', transform: 'scale(1)' }
				},
				'slide-up': {
					'0%': { opacity: '0', transform: 'translateY(30px)' },
					'100%': { opacity: '1', transform: 'translateY(0)' }
				},
				'glow-pulse': {
					'0%, 100%': { boxShadow: '0 0 20px rgba(153, 51, 255, 0.3)' },
					'50%': { boxShadow: '0 0 40px rgba(153, 51, 255, 0.6)' }
				},
				'text-shimmer': {
					'0%': { backgroundPosition: '-200% center' },
					'100%': { backgroundPosition: '200% center' }
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'float': 'float 6s ease-in-out infinite',
				'pulse-light': 'pulse-light 3s ease-in-out infinite',
				'lightning-flash': 'lightning-flash 5s ease-in-out infinite',
				'circuit-glow': 'circuit-glow 3s ease-in-out infinite',
				'cyber-scan': 'cyber-scan 3s linear infinite',
				'digital-flicker': 'digital-flicker 5s linear infinite',
				'energy-pulse': 'energy-pulse 3s ease-in-out infinite',
				'spin-slow': 'spin-slow 8s linear infinite',
				'gradient-x': 'gradient-x 3s ease infinite',
				'fade-in': 'fade-in 0.6s ease-out',
				'scale-in': 'scale-in 0.4s ease-out',
				'slide-up': 'slide-up 0.6s ease-out',
				'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
				'text-shimmer': 'text-shimmer 2s linear infinite'
			},
			backgroundImage: {
				'circuit-pattern': "url('/public/Bravers-uploads/42f97be2-5c98-43ad-b82d-8ba8983f7966.png')",
				'energy-waves': "url('/public/Bravers-uploads/683ed316-0859-46c4-acbf-b7954eeb0402.png')"
			}
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
