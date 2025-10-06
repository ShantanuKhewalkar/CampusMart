# CampusMart AI ChatBot

## Overview
The CampusMart AI ChatBot is an intelligent virtual assistant designed to help students navigate the campus marketplace. It provides instant support for common queries about buying, selling, safety, and platform usage.

## Features

### 🤖 **Intelligent Responses**
- Natural language processing for user queries
- Context-aware responses based on keywords
- Comprehensive knowledge base about CampusMart

### 💬 **Interactive UI**
- Modern chat interface with smooth animations
- Typing indicators and message timestamps
- Minimizable and closable chat window
- Quick reply buttons for common questions

### 📚 **Knowledge Areas**
- **Buying Process**: Step-by-step guidance for purchasing items
- **Selling Process**: Complete guide for listing products
- **Safety Tips**: Campus-specific safety guidelines
- **Account Management**: Registration, login, and profile help
- **Product Categories**: Available categories and search tips
- **Payment Methods**: Supported payment options
- **Campus Locations**: Safe meeting spots and timing
- **Support**: Contact information and reporting issues

### 🎯 **Quick Replies**
Pre-defined buttons for instant access to:
- How to buy/sell guides
- Safety tips
- Product categories
- Contact support
- Meeting locations
- Payment methods
- Account help

## Technical Implementation

### Components
- `ChatBot.js` - Main chat interface component
- `chatbotService.js` - AI response logic and knowledge base

### Key Features
- **Responsive Design**: Works on desktop and mobile
- **Dark Mode Support**: Adapts to user's theme preference
- **Smooth Animations**: Enhanced user experience with transitions
- **Error Handling**: Graceful fallbacks for failed responses
- **Extensible**: Ready for AI API integration

### Future Enhancements
- Integration with OpenAI GPT or similar AI services
- Conversation memory and context retention
- Multi-language support
- Analytics and usage tracking
- Advanced NLP capabilities

## Usage

The chatbot appears as a floating button in the bottom-right corner of every page. Users can:

1. **Click the chat button** to open the interface
2. **Type questions** in natural language
3. **Use quick replies** for instant answers
4. **Minimize/maximize** the chat window
5. **Close** when done

## Supported Query Types

### Buying Queries
- "How do I buy something?"
- "What payment methods are available?"
- "Is it safe to buy here?"
- "Where should I meet the seller?"

### Selling Queries
- "How do I sell my items?"
- "How should I price my products?"
- "What photos should I upload?"
- "How do I create a listing?"

### General Help
- "What categories are available?"
- "How do I contact support?"
- "Where can I meet on campus?"
- "How do I create an account?"

## Customization

The chatbot can be easily customized by modifying:
- Response templates in `chatbotService.js`
- UI styling in `ChatBot.js`
- Quick reply options
- Knowledge base content

## Integration

The chatbot is automatically included in the main App component and appears on all pages. No additional setup required for basic functionality.

For AI API integration, update the `getAIResponse` method in `chatbotService.js` to connect with your preferred AI service.
