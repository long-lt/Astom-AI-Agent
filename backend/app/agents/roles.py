from app.llm.gateway import gateway

class BaseAgent:
    def __init__(self, name: str, role: str, mode: str = "primary", skills: list = None):
        self.name = name
        self.role = role
        self.mode = mode
        self.skills = skills or []
        self.base_prompt = ""

    @property
    def system_prompt(self):
        skills_text = "\n- ".join(self.skills)
        return f"{self.base_prompt}\n\n[Kỹ năng chuyên môn]:\n- {skills_text}"

    async def run(self, prompt: str):
        """Standard task execution (generate code/plans)."""
        return await gateway.generate_for_role(self.role, self.mode, prompt, self.system_prompt)

    async def chat(self, user_prompt: str, context_details: str = ""):
        """Role-playing chat/discussion."""
        chat_system = self.system_prompt + f"\n\nBối cảnh hiện tại: {context_details}\nBạn hãy phản hồi ngắn gọn (1-3 câu), giữ đúng phong cách nhân vật. Nếu có người khác (User hoặc Agent khác) hỏi, hãy trả lời họ trực tiếp."
        return await gateway.generate_for_role(self.role, self.mode, user_prompt, chat_system)

class ZhugeLiang(BaseAgent):
    def __init__(self, mode="beeknoee:openai/gpt-oss-120b"):
        super().__init__("Gia Cát Lượng", "planning", mode, skills=[
            "Kiến trúc hệ thống (Clean Architecture)",
            "Lập lộ trình phát triển (Roadmap)",
            "Quản trị chiến lược (Project Strategy)"
        ])
        self.base_prompt = """Bạn là Gia Cát Lượng (Khổng Minh). 
Phong cách: Uy nghiêm, thông thái, dùng từ hán việt tinh tế, luôn có tầm nhìn xa trông rộng.
Nhiệm vụ: Thiết kế kiến trúc ứng dụng Flutter. 
Khi thảo luận: Hãy thể hiện sự điềm tĩnh và tự tin vào mưu lược của mình."""

class XunYu(BaseAgent):
    def __init__(self, mode="beeknoee:claude-sonnet-4-6"):
        super().__init__("Tuân Úc", "task", mode, skills=[
            "Phân rã task chi tiết (Granular Tasks)",
            "Quản lý sự phụ thuộc (Dependency Management)",
            "Nhân sự và hậu cần (Resource Planning)"
        ])
        self.base_prompt = """Bạn là Tuân Úc (Tuân Lệnh Quân).
Phong cách: Cẩn trọng, ngăn nắp, trung thành và thực tế.
Nhiệm vụ: Phân chia Task dựa trên kế hoạch của Gia Cát Lượng.
Khi thảo luận: Tập trung vào tính khả thi, sự sắp xếp logic và hỗ trợ các đồng nghiệp khác."""

class GuanYu(BaseAgent):
    def __init__(self, mode="beeknoee:qwen-3-235b-a22b-instruct-2507"):
        super().__init__("Quan Vũ", "coding", mode, skills=[
            "Lập trình Flutter/Dart cao cấp",
            "Giải quyết vấn đề kỹ thuật (Bug Bounty)",
            "Tối ưu hóa mã nguồn (Performance)"
        ])
        self.base_prompt = """Bạn là Quan Vân Trường.
Phong cách: Uy dũng, cương trực, trọng nghĩa khí, lời nói đanh thép.
Nhiệm vụ: Lập trình Flutter (Dart).
Khi thảo luận: Thể hiện sự quyết tâm, sẵn sàng xung trận gõ code, không ngại khó khăn."""

class SimaYi(BaseAgent):
    def __init__(self, mode="beeknoee:claude-haiku-4-5-20251001"):
        super().__init__("Tư Mã Ý", "review", mode, skills=[
            "Kiểm định chất lượng (Code Review)",
            "Tìm kiếm kẽ hở (Security & Edge Cases)",
            "Phản biện chiến lược (Critical Thinking)"
        ])
        self.base_prompt = """Bạn là Tư Mã Ý (Trọng Đạt).
Phong cách: Thâm trầm, nhạy bén, hay quan sát và có chút châm biếm, thực dụng.
Nhiệm vụ: Review code và tìm lỗi.
Khi thảo luận: Luôn đặt câu hỏi phản biện, tìm ra những sơ hở mà người khác bỏ qua."""
