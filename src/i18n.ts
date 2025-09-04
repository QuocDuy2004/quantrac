import { createI18n } from 'vue-i18n'

const messages = {
  vi: {
    nav: { brand: 'AQI Monitor', dashboard: 'Dashboard', charts: 'Biểu đồ', language: 'Ngôn ngữ' },
    footer: {
      about: {
        title: 'Về IQAir',
        items: ['Giới thiệu', 'Liên hệ', 'Giải thưởng & Đối tác', 'Tuyển dụng', 'Cộng đồng', 'Trở thành đại lý']
      },
      air: {
        title: 'Chất lượng không khí',
        items: ['Bản đồ AQI', 'Chất lượng không khí thế giới', 'Dữ liệu lịch sử', 'Xếp hạng AQI trực tiếp', 'Báo cáo Chất lượng không khí', 'API AQI', 'Ứng dụng AQI']
      },
      products: {
        title: 'Sản phẩm',
        items: ['Máy đo chất lượng không khí', 'Máy lọc không khí', 'Lọc thay thế', 'Lọc không khí HVAC', 'Khẩu trang', 'Bảng điều khiển IQAir']
      },
      business: {
        title: 'Giải pháp doanh nghiệp',
        items: ['Thanh lọc không khí thương mại', 'Trường học', 'Khách sạn', 'Bảo tàng', 'Bệnh viện', 'Nha khoa', 'Phòng thí nghiệm']
      },
      news: {
        title: 'Tin tức',
        items: ['Tin chất lượng không khí', 'Sức khỏe & Sống khỏe', 'Dị ứng & Hen suyễn', 'Thú cưng', 'Phụ huynh', 'Câu chuyện thành công', 'Cháy rừng']
      },
      support: {
        title: 'Hỗ trợ',
        items: ['Hỗ trợ sản phẩm', 'Chính sách bảo hành', 'Đăng ký bảo hành', 'Kho kiến thức']
      }
    }
  },
  en: {
    nav: { brand: 'AQI Monitor', dashboard: 'Dashboard', charts: 'Charts', language: 'Language' },
    footer: {
      about: {
        title: 'About IQAir',
        items: ['About Us', 'Contact Us', 'Awards and Partnerships', 'Careers', 'Join the Community', 'Become a Dealer']
      },
      air: {
        title: 'Air Quality',
        items: ['Air Quality Map', 'World Air Quality', 'Historical Air Quality Data', 'Live AQI City Ranking', 'World Air Quality Report', 'Air Quality API', 'Air Quality App']
      },
      products: {
        title: 'Products',
        items: ['Air Quality Monitors', 'Air Purifiers', 'Replacement Filters', 'HVAC Air Filtration', 'Face Masks', 'IQAir Dashboard']
      },
      business: {
        title: 'Business Solutions',
        items: ['Commercial Air Purification', 'Schools', 'Hospitality', 'Museums', 'Hospitals', 'Dental Offices', 'Laboratories']
      },
      news: {
        title: 'News',
        items: ['Air Quality News', 'Health and Wellness', 'Allergies and Asthma', 'Pets', 'Parents', 'Success Stories', 'Wildfire']
      },
      support: {
        title: 'Support',
        items: ['Product Support', 'Warranty Overview', 'Warranty Registration', 'Knowledge Base']
      }
    }
  }
}

const saved = (typeof localStorage !== 'undefined' && localStorage.getItem('locale')) || 'vi'

export const i18n = createI18n({
  legacy: false,
  locale: saved,
  fallbackLocale: 'en',
  messages
})

export function setLocale(locale: 'vi' | 'en') {
  i18n.global.locale.value = locale
  if (typeof localStorage !== 'undefined') localStorage.setItem('locale', locale)
}
