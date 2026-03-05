import os
import logging
from datetime import datetime
from openpyxl import load_workbook
from skills.base import SkillBase

logger = logging.getLogger("QuotationAssistant")

class QuotationAssistant(SkillBase):
    """报价单助手技能"""

    def __init__(self, user_id, role):
        super().__init__(user_id, role)
        self.template_path = os.getenv("TEMPLATE_ROOT_PATH", "./templates/")
        # 允许执行的角色：财务、经理、工程师、管理员
        # 注意：工程师只能查看/生成报价，但根据 Prompt 经理拥有审批权
        self.allowed_roles = ['Finance', 'Manager', 'Engineer', 'Admin']

    def generate_quotation(self, data):
        """
        生成报价单 (Excel 示例)
        data: 结构化数据，包含:
        - customer_name: 客户名称
        - quotation_no: 报价单号 (系统生成)
        - items: 商品列表, 每个 item 包含:
          - name: 产品名称
          - spec: 规格 (可选)
          - quantity: 数量
          - price: 单价
          - subtotal: 小计 (系统计算)
        """
        
        # 1. 权限校验
        if not self.check_permission(self.allowed_roles):
            return "抱歉，您没有权限生成报价单，请联系财务或经理。"

        try:
            # 2. 准备数据
            timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
            quotation_no = data.get('quotation_no', f"QT-{timestamp}")
            customer_name = data.get('customer_name', "未知客户")
            contact_person = data.get('contact_person', "")
            delivery_date = data.get('delivery_date', "")
            tax_included = data.get('tax_included', False)
            handler = data.get('handler', "")
            items = data.get('items', [])
            
            # 3. 模板填充 (假设模板名为 quotation_template.xlsx)
            template_file = os.path.join(self.template_path, "德川报价单模版.xlsx")
            if not os.path.exists(template_file):
                return f"❌ 错误: 找不到报价单模板 {template_file}"

            wb = load_workbook(template_file)
            ws = wb.active
            
            # 填充头信息 - 根据模板结构调整坐标
            ws['A5'] = f"客户：{customer_name}"
            ws['H5'] = f"报价单号：{quotation_no}"
            ws['A6'] = f"联系人：{contact_person}"
            ws['H6'] = f"日期：{datetime.now().strftime('%Y-%m-%d')}"
            ws['A17'] = f"交货日期：{delivery_date}"
            ws['F17'] = "含税3%" if tax_included else "不含税"
            ws['A22'] = f"经办人签名：{handler}"

            # 填充明细行 (从第8行开始)
            start_row = 8
            for i, item in enumerate(items):
                current_row = start_row + i
                ws[f'D{current_row}'] = item.get('name', "")
                ws[f'G{current_row}'] = item.get('quantity', 0)
                ws[f'H{current_row}'] = item.get('price', 0)
                ws[f'I{current_row}'] = item.get('quantity', 0) * item.get('price', 0)

            # 4. 保存临时文件
            output_filename = f"报价单_{customer_name}_{timestamp}.xlsx"
            output_path = self.get_temp_path(output_filename)
            wb.save(output_path)
            
            logger.info(f"报价单生成成功: {output_path}")
            
            # 返回生成的临时文件路径，供后续回传
            return output_path

        except Exception as e:
            return self.handle_error(e, context=f"生成报价单失败: {data}")

    def parse_llm_result(self, llm_content):
        """
        解析 LLM 提取的结构化数据
        通常由 OpenClaw 调用 LLM 后传入其输出字符串
        这里需要一个稳定的 JSON 解析逻辑
        """
        # TODO: 实现稳定的 LLM 解析逻辑，提取出符合 generate_quotation 格式的数据
        pass
