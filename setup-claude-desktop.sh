#!/bin/bash

# Setup script for configuring Claude Desktop with the AI News MCP Server

echo "🔧 MCP AI News Server - Claude Desktop Setup"
echo "=============================================="
echo ""

# Detect OS
if [[ "$OSTYPE" == "darwin"* ]]; then
    CONFIG_DIR="$HOME/Library/Application Support/Claude"
    OS_NAME="macOS"
elif [[ "$OSTYPE" == "msys" || "$OSTYPE" == "win32" ]]; then
    CONFIG_DIR="$APPDATA/Claude"
    OS_NAME="Windows"
else
    echo "❌ Unsupported operating system: $OSTYPE"
    exit 1
fi

CONFIG_FILE="$CONFIG_DIR/claude_desktop_config.json"

echo "📍 Detected OS: $OS_NAME"
echo "📁 Config directory: $CONFIG_DIR"
echo "📄 Config file: $CONFIG_FILE"
echo ""

# Get absolute path to this project
PROJECT_PATH="$(cd "$(dirname "$0")" && pwd)"
SERVER_PATH="$PROJECT_PATH/build/index.js"

echo "🗂️  Project path: $PROJECT_PATH"
echo "🔍 Server path: $SERVER_PATH"
echo ""

# Check if build exists
if [ ! -f "$SERVER_PATH" ]; then
    echo "❌ Server not built! Running npm run build..."
    npm run build
    if [ $? -ne 0 ]; then
        echo "❌ Build failed. Please fix errors and try again."
        exit 1
    fi
    echo "✅ Build successful!"
    echo ""
fi

# Create config directory if it doesn't exist
if [ ! -d "$CONFIG_DIR" ]; then
    echo "📁 Creating config directory..."
    mkdir -p "$CONFIG_DIR"
fi

# Backup existing config if it exists
if [ -f "$CONFIG_FILE" ]; then
    BACKUP_FILE="${CONFIG_FILE}.backup.$(date +%Y%m%d_%H%M%S)"
    echo "💾 Backing up existing config to:"
    echo "   $BACKUP_FILE"
    cp "$CONFIG_FILE" "$BACKUP_FILE"
    echo ""
fi

# Create or update config
if [ -f "$CONFIG_FILE" ]; then
    echo "📝 Updating existing configuration..."

    # Check if jq is installed
    if command -v jq &> /dev/null; then
        # Use jq to merge configs
        CONFIG_CONTENT=$(cat "$CONFIG_FILE")
        NEW_CONFIG=$(echo "$CONFIG_CONTENT" | jq --arg path "$SERVER_PATH" \
            '.mcpServers["ai-news"] = {
                "command": "node",
                "args": [$path]
            }')
        echo "$NEW_CONFIG" > "$CONFIG_FILE"
        echo "✅ Configuration updated using jq"
    else
        # Manual instructions if jq not available
        echo "⚠️  jq not installed. Please manually add this to $CONFIG_FILE:"
        echo ""
        echo "{"
        echo "  \"mcpServers\": {"
        echo "    \"ai-news\": {"
        echo "      \"command\": \"node\","
        echo "      \"args\": [\"$SERVER_PATH\"]"
        echo "    }"
        echo "  }"
        echo "}"
        echo ""
        echo "💡 Tip: Install jq for automatic config updates:"
        if [[ "$OSTYPE" == "darwin"* ]]; then
            echo "   brew install jq"
        else
            echo "   https://jqlang.github.io/jq/download/"
        fi
        exit 0
    fi
else
    echo "📝 Creating new configuration file..."
    cat > "$CONFIG_FILE" <<EOF
{
  "mcpServers": {
    "ai-news": {
      "command": "node",
      "args": ["$SERVER_PATH"]
    }
  }
}
EOF
    echo "✅ Configuration file created"
fi

echo ""
echo "✨ Setup complete!"
echo ""
echo "📋 Next steps:"
echo "   1. Completely quit Claude Desktop"
echo "   2. Restart Claude Desktop"
echo "   3. Look for the hammer icon (🔨) to verify tools are loaded"
echo "   4. Try asking: 'Get me the latest AI news from Hacker News'"
echo ""
echo "🔧 To verify the configuration:"
echo "   cat \"$CONFIG_FILE\""
echo ""
echo "📚 For more info, see README.md"
