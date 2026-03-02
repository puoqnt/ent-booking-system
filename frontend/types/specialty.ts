// ENT (Ear - Nose - Throat) specialties with slug + detail
export const SPECIALTIES = [
  {
    slug: "benh-ly-ve-tai",
    image: "https://picsum.photos/seed/ear-disease/400/260",
    name: "Bệnh lý về Tai",
    description:
      "Chẩn đoán và điều trị viêm tai giữa, viêm tai ngoài, thủng màng nhĩ và nghe kém.",
    href: "/specialties/benh-ly-ve-tai",
    functions: [
      "Khám, chẩn đoán và điều trị các bệnh lý tai ngoài, tai giữa và tai trong.",
      "Thực hiện các thủ thuật vá màng nhĩ, đặt ống thông khí cho trẻ em.",
      "Phẫu thuật chỉnh hình tai giữa (tympanoplasty, mastoidectomy).",
      "Điều trị nghe kém, ù tai, chóng mặt do bệnh lý tai.",
    ],
    mission: [
      "Là đơn vị đầu ngành trong điều trị bệnh lý tai, phục hồi thính lực cho bệnh nhân.",
      "Đào tạo bác sĩ nội trú và chuyên khoa về tai học.",
      "Nghiên cứu và ứng dụng các kỹ thuật phẫu thuật tai tiên tiến.",
    ],
  },
  {
    slug: "benh-ly-ve-mui",
    image: "https://picsum.photos/seed/nose-disease/400/260",
    name: "Bệnh lý về Mũi",
    description:
      "Điều trị viêm mũi dị ứng, polyp mũi, viêm xoang cấp và mãn tính.",
    href: "/specialties/benh-ly-ve-mui",
    functions: [
      "Khám và điều trị viêm mũi dị ứng, viêm mũi vận mạch.",
      "Phẫu thuật nội soi mũi xoang (FESS) điều trị viêm xoang mãn tính.",
      "Chỉnh hình vách ngăn mũi lệch (septoplasty).",
      "Cắt polyp mũi, điều trị chảy máu cam tái phát.",
    ],
    mission: [
      "Cung cấp dịch vụ điều trị bệnh mũi xoang toàn diện, từ nội khoa đến phẫu thuật.",
      "Triển khai kỹ thuật phẫu thuật nội soi mũi xoang ít xâm lấn.",
      "Giảm thiểu tái phát bệnh viêm xoang mãn tính cho bệnh nhân.",
    ],
  },
  {
    slug: "benh-ly-ve-hong",
    image: "https://picsum.photos/seed/throat-disease/400/260",
    name: "Bệnh lý về Họng",
    description:
      "Khám và điều trị viêm họng, viêm amidan, viêm thanh quản và rối loạn giọng nói.",
    href: "/specialties/benh-ly-ve-hong",
    functions: [
      "Khám và điều trị viêm họng cấp, mãn tính, áp-xe họng.",
      "Phẫu thuật cắt amidan, nạo VA bằng kỹ thuật coblation.",
      "Nội soi thanh quản chẩn đoán và điều trị bệnh lý dây thanh.",
      "Điều trị rối loạn giọng nói (khàn tiếng, mất giọng) chuyên sâu.",
    ],
    mission: [
      "Chăm sóc toàn diện bệnh lý vùng họng – thanh quản cho mọi lứa tuổi.",
      "Phát triển kỹ thuật vi phẫu thanh quản bảo tồn chức năng phát âm.",
      "Hỗ trợ điều trị ung thư thanh quản giai đoạn sớm.",
    ],
  },
  {
    slug: "dau-co",
    image: "https://picsum.photos/seed/headneck/400/260",
    name: "Đầu – Cổ",
    description:
      "Chẩn đoán và phẫu thuật bướu cổ, tuyến giáp, tuyến nước bọt và ung thư vùng đầu cổ.",
    href: "/specialties/dau-co",
    functions: [
      "Chẩn đoán và phẫu thuật bướu cổ, u tuyến giáp lành và ác tính.",
      "Phẫu thuật tuyến nước bọt (mang tai, dưới hàm).",
      "Điều trị đa mô thức ung thư vùng đầu cổ (phẫu thuật, xạ trị, hoá trị).",
      "Phẫu thuật tái tạo sau điều trị ung thư đầu cổ.",
    ],
    mission: [
      "Là trung tâm đầu ngành về phẫu thuật đầu cổ với kỹ thuật vi phẫu tái tạo.",
      "Phối hợp đa chuyên khoa trong điều trị ung thư đầu cổ.",
      "Nâng cao tỷ lệ phát hiện sớm và điều trị thành công ung thư vùng đầu cổ.",
    ],
  },
  {
    slug: "viem-xoang",
    image: "https://picsum.photos/seed/sinusitis/400/260",
    name: "Viêm xoang",
    description:
      "Điều trị nội khoa và phẫu thuật nội soi viêm xoang mãn tính, polyp xoang.",
    href: "/specialties/viem-xoang",
    functions: [
      "Chẩn đoán viêm xoang cấp, mãn tính bằng nội soi và CT xoang.",
      "Phẫu thuật nội soi chức năng xoang (FESS) tối thiểu xâm lấn.",
      "Điều trị polyp xoang tái phát bằng liệu pháp sinh học.",
      "Rửa xoang và chăm sóc hậu phẫu toàn diện.",
    ],
    mission: [
      "Tiên phong trong kỹ thuật phẫu thuật xoang nội soi tại Việt Nam.",
      "Giảm tỷ lệ tái phát viêm xoang mãn tính sau phẫu thuật.",
      "Nghiên cứu ứng dụng sinh học phân tử trong điều trị polyp xoang.",
    ],
  },
  {
    slug: "thinh-hoc",
    image: "https://picsum.photos/seed/audiology/400/260",
    name: "Thính học",
    description:
      "Đo thính lực, tư vấn và điều trị các rối loạn thính giác, ù tai, chóng mặt.",
    href: "/specialties/thinh-hoc",
    functions: [
      "Đo thính lực đơn âm, đo nhĩ lượng, đo điện thế thính giác thân não (ABR).",
      "Tư vấn và lắp máy trợ thính cho bệnh nhân nghe kém.",
      "Phục hồi chức năng thính giác và điều trị ù tai.",
      "Chẩn đoán và điều trị chóng mặt do bệnh lý tai trong.",
    ],
    mission: [
      "Chuẩn hoá quy trình tầm soát nghe kém sơ sinh toàn quốc.",
      "Phát triển dịch vụ phục hồi thính giác hiện đại, tiếp cận mọi đối tượng.",
      "Nghiên cứu về ù tai mãn tính và các liệu pháp điều trị mới.",
    ],
  },
  {
    slug: "roi-loan-giac-ngu",
    image: "https://picsum.photos/seed/sleep-disorder/400/260",
    name: "Rối loạn giấc ngủ",
    description:
      "Chẩn đoán và điều trị ngáy ngủ, hội chứng ngưng thở khi ngủ do tắc nghẽn.",
    href: "/specialties/roi-loan-giac-ngu",
    functions: [
      "Đo đa ký giấc ngủ (polysomnography) chẩn đoán ngưng thở khi ngủ.",
      "Điều trị OSAS bằng máy áp lực dương liên tục (CPAP/BiPAP).",
      "Phẫu thuật chỉnh hình đường thở trên (UPPP, hyoid suspension).",
      "Tư vấn vệ sinh giấc ngủ và thay đổi lối sống.",
    ],
    mission: [
      "Nâng cao nhận thức cộng đồng về hội chứng ngưng thở khi ngủ.",
      "Triển khai phòng đa ký giấc ngủ chuẩn quốc tế tại bệnh viện.",
      "Phối hợp đa chuyên khoa (TMH, tim mạch, hô hấp) trong điều trị OSAS.",
    ],
  },
  {
    slug: "tai-mui-hong-nhi",
    image: "https://picsum.photos/seed/pediatric-ent/400/260",
    name: "Tai Mũi Họng Nhi",
    description:
      "Khám và điều trị các bệnh lý tai mũi họng chuyên biệt cho trẻ sơ sinh và trẻ em.",
    href: "/specialties/tai-mui-hong-nhi",
    functions: [
      "Tầm soát và điều trị nghe kém bẩm sinh ở trẻ sơ sinh.",
      "Điều trị viêm tai giữa tái phát, viêm VA, viêm amidan ở trẻ em.",
      "Phẫu thuật nạo VA, cắt amidan, đặt ống thông khí an toàn cho trẻ.",
      "Chẩn đoán và xử lý dị vật tai – mũi – họng ở trẻ em.",
    ],
    mission: [
      "Bảo vệ thính lực và chức năng TMH cho trẻ em từ giai đoạn sơ sinh.",
      "Chuyên biệt hoá quy trình thăm khám và điều trị TMH cho từng lứa tuổi.",
      "Hỗ trợ phụ huynh trong chăm sóc và phòng ngừa bệnh lý TMH ở trẻ.",
    ],
  },
];
