import express from 'express';
import { getGzhContent } from '@wenyan-md/core/wrapper';

const app = express();
const PORT = process.env.PORT || 3000;

// 解析JSON请求体
app.use(express.json({ limit: '10mb' }));

// 可用的主题列表
const AVAILABLE_THEMES = [
  'default',
  'orangeheart',
  'rainbow',
  'lapis',
  'pie',
  'maize',
  'purple',
  'phycat'
];

// 可用的代码高亮主题
const AVAILABLE_HIGHLIGHT_THEMES = [
  'atom-one-dark',
  'atom-one-light',
  'dracula',
  'github-dark',
  'github',
  'monokai',
  'solarized-dark',
  'solarized-light',
  'xcode'
];

/**
 * POST /api/convert
 * 将Markdown转换为格式化的公众号内容
 * 
 * 请求体:
 * {
 *   "content": "# Markdown内容",
 *   "theme": "lapis",              // 可选，默认 "default"
 *   "highlightTheme": "github",    // 可选，默认 "github"
 *   "isMacStyle": true             // 可选，默认 true
 * }
 * 
 * 响应:
 * {
 *   "success": true,
 *   "data": {
 *     "title": "文章标题",
 *     "cover": "封面图",
 *     "content": "格式化后的HTML内容",
 *     "description": "文章描述"
 *   }
 * }
 */
app.post('/api/convert', async (req, res) => {
  try {
    const {
      content: inputContent,
      theme = 'default',
      highlightTheme = 'github',
      isMacStyle = true
    } = req.body;

    // 验证必填参数
    if (!inputContent) {
      return res.status(400).json({
        success: false,
        error: 'Missing required field: content'
      });
    }

    // 验证主题
    if (!AVAILABLE_THEMES.includes(theme)) {
      return res.status(400).json({
        success: false,
        error: `Invalid theme. Available themes: ${AVAILABLE_THEMES.join(', ')}`
      });
    }

    // 验证代码高亮主题
    if (!AVAILABLE_HIGHLIGHT_THEMES.includes(highlightTheme)) {
      return res.status(400).json({
        success: false,
        error: `Invalid highlightTheme. Available themes: ${AVAILABLE_HIGHLIGHT_THEMES.join(', ')}`
      });
    }

    // 调用wenyan-core进行转换
    const { title, cover, content, description } = await getGzhContent(
      inputContent,
      theme,
      highlightTheme,
      isMacStyle
    );

    res.json({
      success: true,
      data: {
        title,
        cover,
        content,
        description
      }
    });
  } catch (error) {
    console.error('Conversion error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error'
    });
  }
});

/**
 * GET /api/themes
 * 获取可用的主题列表
 */
app.get('/api/themes', (req, res) => {
  res.json({
    success: true,
    data: {
      themes: AVAILABLE_THEMES,
      highlightThemes: AVAILABLE_HIGHLIGHT_THEMES
    }
  });
});

/**
 * GET /health
 * 健康检查接口
 */
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// 启动服务
app.listen(PORT, () => {
  console.log(`Wenyan server is running on http://localhost:${PORT}`);
  console.log('\nAvailable endpoints:');
  console.log('  POST /api/convert  - Convert markdown to formatted content');
  console.log('  GET  /api/themes   - Get available themes');
  console.log('  GET  /health       - Health check');
});
