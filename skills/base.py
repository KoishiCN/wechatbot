import os
import logging
from datetime import datetime
from dotenv import load_dotenv

# 加载环境变量
load_dotenv()

# 日志配置
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")
logging.basicConfig(
    level=getattr(logging, LOG_LEVEL),
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger("AssistantBase")

class SkillBase:
    """所有技能的基类，处理权限、日志和错误转发"""
    
    def __init__(self, user_id, role):
        self.user_id = user_id
        self.role = role
        self.admin_id = os.getenv("ADMIN_WECHAT_ID")

    def check_permission(self, required_roles):
        """校验用户是否有权执行该技能"""
        if self.role == 'Admin':
            return True
        if self.role in required_roles:
            return True
        return False

    def handle_error(self, e, context=""):
        """统一错误处理，向管理员发送详细堆栈"""
        error_msg = f"❌ [ERROR] 用户 {self.user_id} ({self.role}) 在执行 {self.__class__.__name__} 时报错:\n"
        error_msg += f"上下文: {context}\n"
        error_msg += f"详情: {str(e)}"
        
        logger.error(error_msg, exc_info=True)
        
        # TODO: 调用微信 API 将 error_msg 发送给 ADMIN_WECHAT_ID
        # 这里的具体实现取决于 OpenClaw 的推送接口
        return "抱歉，我处理时遇到了点小麻烦，已通知管理员，请稍后重试。"

    def get_temp_path(self, filename):
        """获取临时文件存储路径"""
        temp_root = os.getenv("TEMP_FILE_PATH", "./temp_files/")
        if not os.path.exists(temp_root):
            os.makedirs(temp_root)
        return os.path.join(temp_root, filename)
