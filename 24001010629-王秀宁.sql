
/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

/*!40000 DROP DATABASE IF EXISTS `wangxiuning_db`*/;

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `wangxiuning_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `wangxiuning_db`;
DROP TABLE IF EXISTS `wang_articles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `wang_articles` (
  `wang_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '图文编号',
  `wang_title` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '成果标题',
  `wang_summary` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '成果摘要',
  `wang_image_url` varchar(1000) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '成果图片地址',
  `wang_category` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '成果分类',
  `wang_author` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '发布团队',
  `wang_views` int unsigned NOT NULL DEFAULT '0' COMMENT '浏览次数',
  `wang_published_at` date NOT NULL COMMENT '发布日期',
  `wang_created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`wang_id`),
  KEY `wang_idx_category` (`wang_category`),
  KEY `wang_idx_published_at` (`wang_published_at`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='科研成果图文列表';
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `wang_articles` WRITE;
/*!40000 ALTER TABLE `wang_articles` DISABLE KEYS */;
INSERT INTO `wang_articles` VALUES (1,'人工智能辅助医学影像诊断系统','融合深度学习与医学影像分析技术，支持肺结节和脑部病灶的智能识别，为临床医生提供辅助诊断参考。','/images/wang_article_medical_ai.jpg','人工智能','智能医疗研究团队',1286,'2026-11-28','2026-12-12 10:19:55'),(2,'高安全固态锂电池关键材料研究','围绕新型固态电解质开展材料改性实验，提升锂电池的离子传导效率、循环稳定性和高温安全性能。','/images/wang_article_battery.jpg','新能源','先进储能材料团队',986,'2026-11-25','2026-12-12 10:19:55'),(3,'无人机多光谱遥感智慧农业平台','利用无人机多光谱遥感数据分析作物长势，为精准灌溉、病虫害预警和农田产量评估提供决策依据。','/images/wang_article_agriculture.jpg','智慧农业','农业信息技术团队',1562,'2026-11-21','2026-12-12 10:19:55'),(4,'工业视觉表面缺陷智能检测平台','面向精密制造产线构建视觉检测模型，可快速识别零件划痕、凹陷与装配异常，提升质检效率。','/images/wang_article_industrial_vision.jpg','智能制造','工业视觉研究团队',2035,'2026-11-18','2026-12-12 10:19:55'),(5,'城市多源交通流量预测模型','综合路网传感器、天气与节假日数据，构建短时交通流量预测模型，为信号配时和拥堵治理提供支持。','/images/wang_article_smart_traffic.jpg','智慧城市','智慧交通研究团队',1748,'2026-11-14','2026-12-12 10:19:55'),(6,'面向政务数据的隐私计算框架','研究多方安全计算与数据脱敏机制，在原始数据不出域的条件下完成联合统计分析和跨部门协作。','/images/wang_article_privacy_computing.jpg','数据安全','隐私计算研究团队',895,'2026-11-09','2026-12-12 10:19:55'),(7,'数字孪生驱动的校园能耗管理','通过建筑数字孪生模型汇聚水电与空调运行数据，实现能耗异常定位、趋势分析和节能策略评估。','/images/wang_article_campus_energy.jpg','绿色低碳','建筑节能研究团队',1124,'2026-11-03','2026-12-12 10:19:55'),(8,'沉浸式文化遗产数字展示系统','结合三维扫描、虚拟重建与交互展示技术，还原文物细节和历史场景，拓展文化遗产数字化传播方式。','/images/wang_article_cultural_heritage.jpg','数字文化','数字人文研究团队',1437,'2026-10-29','2026-12-12 10:19:55');
/*!40000 ALTER TABLE `wang_articles` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `wang_attractions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `wang_attractions` (
  `wang_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '景点ID',
  `wang_name` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '景点名称',
  `wang_category` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '分类：海滨/亲子/历史/海岛/乐园',
  `wang_summary` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '一句话摘要',
  `wang_description` text COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '详细介绍',
  `wang_cover_image` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '封面图本地路径',
  `wang_images` text COLLATE utf8mb4_unicode_ci COMMENT '图集 JSON 数组',
  `wang_tags` text COLLATE utf8mb4_unicode_ci COMMENT '标签 JSON 数组',
  `wang_address` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '地址',
  `wang_ticket_price` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '票价',
  `wang_open_time` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '开放时间',
  `wang_rating` decimal(2,1) NOT NULL DEFAULT '4.5' COMMENT '评分',
  `wang_views` int unsigned NOT NULL DEFAULT '0' COMMENT '浏览量',
  `wang_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`wang_id`),
  KEY `wang_idx_category` (`wang_category`),
  KEY `wang_idx_name` (`wang_name`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='大连景点表';
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `wang_attractions` WRITE;
/*!40000 ALTER TABLE `wang_attractions` DISABLE KEYS */;
INSERT INTO `wang_attractions` VALUES (1,'星海广场','海滨','亚洲最大的城市广场之一，海边喂海鸥与夜景音乐喷泉的浪漫地标。','星海广场位于大连南部海滨，是亚洲最大的城市广场之一，总面积约176万平方米。广场以百年城雕、华表广场和音乐喷泉闻名，可远眺星海湾大桥横跨海面。傍晚时分成千上万只海鸥聚集于广场前海岸，吸引大量游客投喂拍照，夏季夜晚的音乐喷泉与灯光秀更是不可错过的浪漫景观。','/images/wang_dalian_xinghai_square.jpg','[\"/images/wang_dalian_xinghai_square.jpg\"]','[\"海滨\",\"免费\",\"摄影\",\"地标\"]','大连市沙河口区中山路572号','免费','全天开放',4.8,25800,'2026-12-12 18:19:55'),(2,'老虎滩海洋公园','亲子','5A级海洋主题公园，极地动物、白鲸海豚表演与跨海索道一站体验。','老虎滩海洋公园是国家5A级旅游景区，坐落在滨海路中段，由极地馆、珊瑚馆、欢乐剧场、海兽馆和鸟语林等组成。游客可以近距离观赏白鲸、企鹅、北极熊等极地动物，观看海豚和白鲸的精彩表演，还能乘坐跨海空中索道俯瞰老虎滩海湾，是亲子出游的热门目的地。','/images/wang_dalian_laohutan.jpg','[\"/images/wang_dalian_laohutan.jpg\"]','[\"亲子\",\"海洋\",\"表演\"]','大连市中山区滨海中路9号','220元/人','08:00-17:00',4.7,31200,'2026-12-12 18:19:55'),(3,'滨海路','海滨','依山傍海的景观大道，串联星海广场、老虎滩与棒棰岛的观景胜地。','滨海路全长约30公里，依山傍海，是连接星海广场、老虎滩与棒棰岛的景观大道，被誉为大连最美公路。沿途设有北大桥、燕窝岭、秀月峰等多个观景台，可俯瞰礁石海岸与碧海蓝天。四季景色各异，春秋适合徒步与骑行，是摄影爱好者和情侣散步的绝佳去处。','/images/wang_dalian_binhai_road.jpg','[\"/images/wang_dalian_binhai_road.jpg\"]','[\"海滨\",\"免费\",\"骑行\",\"摄影\"]','大连市中山区滨海路（星海广场至棒棰岛）','免费','全天开放',4.9,27600,'2026-12-12 18:19:55'),(4,'金石滩国家旅游度假区','海滨','海蚀地貌与黄金海岸并存的国家级度假区，地质奇观与沙滩度假兼得。','金石滩国家旅游度假区位于大连金州区黄海之滨，以奇特的海蚀地貌和金石滩国家地质公园著称。景区内龟裂石、恐龙探海等地质遗迹保存完好，被誉为“凝固的动物世界”。这里还有黄金海岸浴场、发现王国主题公园和高尔夫球场，夏季可戏水踏浪，是集观光、休闲、度假于一体的海滨胜地。','/images/wang_dalian_jinshitan.jpg','[\"/images/wang_dalian_jinshitan.jpg\"]','[\"海滨\",\"地质\",\"摄影\"]','大连市金州区金石滩国家旅游度假区','景区免费，地质公园约60元','08:00-17:00',4.6,19800,'2026-12-12 18:19:55'),(5,'圣亚海洋世界','亲子','中国第一座海底通道式水族馆，白鲸海豚表演与极地动物齐聚。','圣亚海洋世界坐落于星海广场西侧，是中国第一座海底通道式水族馆，拥有长达118米的海底通道。馆内饲养着鲨鱼、海龟、鳐鱼等数百种海洋生物，另有极地世界、珊瑚世界和深海传奇三大场馆。白鲸与海豚表演、企鹅喂食秀深受小朋友喜爱，是雨天也能游玩的室内亲子场馆。','/images/wang_dalian_shengya.jpg','[\"/images/wang_dalian_shengya.jpg\"]','[\"亲子\",\"海洋\",\"表演\"]','大连市沙河口区中山路608-6-8号','190元/人','08:30-17:00',4.5,22400,'2026-12-12 18:19:55'),(6,'大连森林动物园','亲子','依山而建的7.2平方公里动物园，散养区乘车穿越猛兽栖息地。','大连森林动物园位于白云山风景区内，占地7.2平方公里，分为圈养区和散养区两部分。园内饲养大熊猫、金丝猴、东北虎、长颈鹿等200余种动物，散养区可乘坐游览车穿行于猛兽之间。园区依山而建，绿树成荫，还设有动物表演和亲子互动区，适合家庭全天游玩。','/images/wang_dalian_forest_zoo.jpg','[\"/images/wang_dalian_forest_zoo.jpg\"]','[\"亲子\",\"动物\",\"自然\"]','大连市西岗区迎春路60号','120元/人','08:30-16:30',4.4,16700,'2026-12-12 18:19:55'),(7,'东港威尼斯水城','海滨','欧式运河与贡多拉游船交织的夜景街区，异国情调的拍照打卡地。','东港威尼斯水城位于大连东港商务区，以意大利威尼斯为蓝本建造，人工运河蜿蜒穿过欧式建筑群，贡多拉小船缓缓穿行其间。夜晚灯光点亮后，钟楼、拱桥与水面倒影交相辉映，极具异国情调。周边配套音乐喷泉、国际会议中心和海滨木栈道，是市民夜游与拍照打卡的热门去处。','/images/wang_dalian_donggang.jpg','[\"/images/wang_dalian_donggang.jpg\"]','[\"海滨\",\"夜景\",\"摄影\",\"免费\"]','大连市中山区港浦路与长江东路交汇处','免费（游船另收费）','全天开放',4.3,14500,'2026-12-12 18:19:55'),(8,'旅顺口风景区','历史','近代史遗迹与军港风光并存的爱国主义教育基地，三面环海。','旅顺口位于大连市旅顺口区，是著名的军港和历史文化名城，素有“半部中国近代史”之称。景区包括白玉山、东鸡冠山北堡垒、旅顺博物馆、日俄监狱旧址等历史遗迹，可登白玉山塔俯瞰旅顺军港全貌。这里三面环海，自然风光与近代历史交织，是开展爱国主义教育和深度游的重要目的地。','/images/wang_dalian_lvshun.jpg','[\"/images/wang_dalian_lvshun.jpg\"]','[\"历史\",\"海岛\",\"爱国主义\"]','大连市旅顺口区白玉山路','部分景点免费，联票约100元','08:00-17:00',4.5,13200,'2026-12-12 18:19:55'),(9,'棒棰岛','海岛','滨海路东端的海岛秘境，清澈海水、黑松林与细沙滩的度假胜地。','棒棰岛位于大连滨海路东端，因离岸小岛形似棒槌而得名，是国家4A级旅游景区。景区内海水清澈、礁石嶙峋，拥有细软的沙滩和成片的黑松林，曾是多位国家领导人疗养之地。游客可沿海边栈道漫步、赶海拾贝，也可乘船环岛观光，夏季这里海水浴场清凉宜人，是远离喧嚣的度假胜地。','/images/wang_dalian_bangchui_island.jpg','[\"/images/wang_dalian_bangchui_island.jpg\"]','[\"海岛\",\"海滨\",\"摄影\"]','大连市中山区棒棰岛路1号','20元/人','08:00-17:00',4.6,15600,'2026-12-12 18:19:55'),(10,'大连发现王国','乐园','东北规模最大的主题乐园，过山车、花车巡游与夜场烟花狂欢。','大连发现王国主题公园位于金石滩国家旅游度假区，是东北地区规模最大的主题乐园，分为疯狂小镇、神秘沙漠、金属工厂、魔法森林等六大主题区。园内设有过山车、大摆锤、激流勇进等数十项游乐设施，每天还有花车巡游和大型实景演出。夏季开放的夜场搭配烟花秀，是年轻人与亲子家庭狂欢的首选。','/images/wang_dalian_discovery_kingdom.jpg','[\"/images/wang_dalian_discovery_kingdom.jpg\"]','[\"乐园\",\"亲子\",\"夜场\"]','大连市金州区金石滩金石路36号','230元/人','09:30-17:00（夜场至21:00）',4.6,24300,'2026-12-12 18:19:55');
/*!40000 ALTER TABLE `wang_attractions` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `wang_tech_news`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `wang_tech_news` (
  `wang_id` int NOT NULL AUTO_INCREMENT COMMENT '新闻ID',
  `wang_title` varchar(200) NOT NULL COMMENT '新闻标题',
  `wang_summary` varchar(500) DEFAULT NULL COMMENT '新闻摘要',
  `wang_content` text COMMENT '新闻正文',
  `wang_category` varchar(50) DEFAULT '科技' COMMENT '新闻分类',
  `wang_source` varchar(100) DEFAULT NULL COMMENT '新闻来源',
  `wang_author` varchar(50) DEFAULT NULL COMMENT '作者',
  `wang_image_url` varchar(500) DEFAULT NULL COMMENT '封面图片URL',
  `wang_view_count` int DEFAULT '0' COMMENT '浏览量',
  `wang_publish_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '发布时间',
  `wang_create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `wang_update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `wang_is_top` tinyint DEFAULT '0' COMMENT '是否置顶 0否1是',
  PRIMARY KEY (`wang_id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='科技新闻表';
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `wang_tech_news` WRITE;
/*!40000 ALTER TABLE `wang_tech_news` DISABLE KEYS */;
INSERT INTO `wang_tech_news` VALUES (1,'DeepSeek-V4 模型发布：推理能力跃升新台阶','国产大模型 DeepSeek-V4 今日正式发布，在多项推理基准测试中刷新纪录。','DeepSeek-V4 采用全新的稀疏专家架构，参数量达到 671B，在 HumanEval、MBPP 等代码测试中表现卓越，中文理解能力大幅提升。','人工智能','科技日报','张明','https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=AI%20neural%20network%20deep%20learning%20futuristic%20blue&image_size=square_hd',12890,'2026-11-28 09:00:00','2026-12-12 18:19:55','2026-12-12 18:19:55',1),(2,'量子计算突破：中国团队实现1000量子比特','我国科研团队成功研制出1000量子比特的超导量子计算机，标志着量子计算迈入新阶段。','该团队突破了超导量子比特的相干时间瓶颈，在特定问题上实现了经典计算机亿倍的加速效果，为密码学、药物研发等领域带来革命性影响。','量子科技','新华社','李华','https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=quantum%20computer%20qubit%20superconducting%20cryo%20lab&image_size=square_hd',8560,'2026-11-27 14:30:00','2026-12-12 18:19:55','2026-12-12 18:19:55',1),(3,'华为鸿蒙系统全球用户突破8亿','鸿蒙系统凭借卓越的分布式能力和流畅体验，全球活跃用户数正式突破8亿大关。','华为 HarmonyOS NEXT 采用完全自主研发的微内核架构，支持多设备无缝协同，应用生态持续完善，已成为全球增长最快的移动操作系统之一。','操作系统','新浪科技','王芳','https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=Huawei%20HarmonyOS%20logo%20smartphone%20ecosystem%20connected%20devices&image_size=square_hd',15230,'2026-11-26 10:15:00','2026-12-12 18:19:55','2026-12-12 18:19:55',0),(4,'6G通信技术取得关键里程碑进展','中国信通院发布6G技术白皮书，太赫兹通信试验速率突破1Tbps。','6G将融合太赫兹通信、智能超表面、空天地一体化等技术，实现全息通信、数字孪生等全新应用场景，预计2030年前后实现商用部署。','通信技术','C114通信网','赵强','https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=6G%20communication%20tower%20future%20network%20global%20connectivity&image_size=square_hd',6780,'2026-11-25 16:45:00','2026-12-12 18:19:55','2026-12-12 18:19:55',0),(5,'AI大模型重塑生物医药研发流程','多家药企采用AI辅助药物设计，研发周期从数年缩短至数月。','AI大模型通过分析海量蛋白质结构和化合物数据，精准预测药物分子与靶点的结合模式，显著降低研发成本，为罕见病和癌症治疗带来新希望。','生物医药','药明康德','陈博士','https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=biotech%20lab%20DNA%20research%20molecules%20pharmaceutical%20innovation&image_size=square_hd',4320,'2026-11-24 11:20:00','2026-12-12 18:19:55','2026-12-12 18:19:55',0),(6,'可控核聚变装置运行时长突破1000秒','EAST东方超环再创世界纪录，为人类清洁能源梦想迈出坚实一步。','中科院等离子体物理研究所团队攻克多项关键技术，使核聚变反应稳定运行时间突破1000秒，离子温度超过1.5亿度，距离商用化目标越来越近。','清洁能源','科技新闻网','刘洋','https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=fusion%20reactor%20tokamak%20plasma%20clean%20energy%20future&image_size=square_hd',9120,'2026-11-23 08:00:00','2026-12-12 18:19:55','2026-12-12 18:19:55',0),(7,'Apple Vision Pro 2 正式发布：重量减半','苹果第二代空间计算设备亮相，佩戴舒适度大幅提升。','Vision Pro 2 采用全新铝合金外壳和更轻薄的Micro-OLED屏幕，重量从第一代的600g降至300g，新增眼动追踪和手势控制的增强版支持。','消费电子','MacRumors','Michael','https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=Apple%20Vision%20Pro%20augmented%20reality%20headset%20glass&image_size=square_hd',11450,'2026-11-22 20:00:00','2026-12-12 18:19:55','2026-12-12 18:19:55',0),(8,'自动驾驶L4级在全国20城开放测试','百度、小马智行等企业获多地L4自动驾驶测试牌照，智能交通时代加速到来。','北京市率先开放全无人自动驾驶商业运营，重庆、深圳等城市陆续跟进，自动驾驶出租车已成为市民日常出行的全新选择，技术日臻成熟。','智能交通','36氪','徐婷','https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=autonomous%20driving%20self-driving%20car%20sensor%20city%20road&image_size=square_hd',7890,'2026-11-21 13:30:00','2026-12-12 18:19:55','2026-12-12 18:19:55',0),(9,'脑机接口技术让瘫痪患者重获行走能力','浙江大学团队通过侵入式脑机接口实现脊髓损伤患者的意识控制行走。','患者通过大脑意念直接控制外骨骼机器人和电刺激装置，成功实现自主行走，为全球数百万脊髓损伤患者带来新的治疗希望。','神经科技','Nature子刊','周教授','https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=brain%20computer%20interface%20neural%20implant%20medical%20breakthrough&image_size=square_hd',5670,'2026-11-20 09:10:00','2026-12-12 18:19:55','2026-12-12 18:19:55',0),(10,'SpaceX星舰完成首次载人轨道试飞','埃隆·马斯克旗下SpaceX实现星舰载人首飞，商业航天新纪元开启。','星舰飞船搭载4名宇航员完成近地轨道飞行并成功返回，验证了飞船的载人能力和再入热防护系统，为未来月球和火星载人任务奠定基础。','商业航天','SpaceX官网','Elon','https://trae-api-cn.mchost.guru/api/ide/v1/tool_text_to_image?prompt=SpaceX%20Starship%20rocket%20launch%20space%20exploration&image_size=square_hd',18760,'2026-11-19 22:00:00','2026-12-12 18:19:55','2026-12-12 18:19:55',0);
/*!40000 ALTER TABLE `wang_tech_news` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `wang_trips`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `wang_trips` (
  `wang_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '行程ID',
  `wang_user_id` int unsigned NOT NULL COMMENT '所属用户ID',
  `wang_title` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '行程标题',
  `wang_days` tinyint unsigned NOT NULL DEFAULT '1' COMMENT '行程天数',
  `wang_items` longtext COLLATE utf8mb4_unicode_ci COMMENT '行程时段 JSON 数组',
  `wang_source` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'llm' COMMENT '来源：llm/manual',
  `wang_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`wang_id`),
  KEY `wang_idx_user_id` (`wang_user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户行程表';
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `wang_trips` WRITE;
/*!40000 ALTER TABLE `wang_trips` DISABLE KEYS */;
INSERT INTO `wang_trips` VALUES (1,2,'大连海滨一日游',1,'[{\"time\":\"08:30\",\"spotName\":\"星海广场\",\"activity\":\"海边漫步、投喂海鸥、拍摄星海湾大桥\",\"tip\":\"早晨人少光线好，可自带面包屑喂海鸥\"},{\"time\":\"11:00\",\"spotName\":\"圣亚海洋世界\",\"activity\":\"穿越海底通道、观看白鲸与海豚表演\",\"tip\":\"提前网上购票可少排队，馆内偏凉可备薄外套\"},{\"time\":\"15:30\",\"spotName\":\"滨海路\",\"activity\":\"沿木栈道徒步至北大桥观景台看日落\",\"tip\":\"傍晚海风较大，注意防晒与补水\"}]','llm','2026-12-12 18:19:55'),(2,3,'亲子两日行程',2,'[{\"time\":\"第1天 09:00\",\"spotName\":\"老虎滩海洋公园\",\"activity\":\"看北极熊企鹅、海豚表演，乘跨海索道\",\"tip\":\"表演场次固定，进园先取演出时间表\"},{\"time\":\"第1天 15:00\",\"spotName\":\"棒棰岛\",\"activity\":\"海边栈道散步、带孩子赶海拾贝\",\"tip\":\"礁石湿滑，给孩子穿防滑鞋\"},{\"time\":\"第2天 09:00\",\"spotName\":\"大连森林动物园\",\"activity\":\"圈养区看大熊猫，散养区乘游览车看猛兽\",\"tip\":\"园区较大，建议预留一整天并带足饮水\"},{\"time\":\"第2天 16:00\",\"spotName\":\"东港威尼斯水城\",\"activity\":\"运河边散步、乘坐贡多拉、看音乐喷泉\",\"tip\":\"夜景更美，喷泉时间以现场公告为准\"}]','llm','2026-12-12 18:19:55'),(3,4,'旅顺历史一日游',1,'[{\"time\":\"08:30\",\"spotName\":\"旅顺口风景区\",\"activity\":\"登白玉山塔俯瞰旅顺军港全貌\",\"tip\":\"军港属军事管理区，听从现场引导\"},{\"time\":\"13:00\",\"spotName\":\"旅顺博物馆\",\"activity\":\"参观青铜器与近代史文物专题展\",\"tip\":\"周一闭馆，需提前确认开放时间\"},{\"time\":\"15:30\",\"spotName\":\"东鸡冠山北堡垒\",\"activity\":\"探访日俄战争遗址，了解近代历史\",\"tip\":\"遗址面积大，穿舒适的步行鞋\"}]','llm','2026-12-12 18:19:55'),(4,5,'摄影打卡两日游',2,'[{\"time\":\"第1天 17:00\",\"spotName\":\"星海广场\",\"activity\":\"拍摄星海湾大桥日落与海鸥群飞\",\"tip\":\"带上长焦镜头，日落前半小时到达\"},{\"time\":\"第1天 20:00\",\"spotName\":\"东港威尼斯水城\",\"activity\":\"拍摄欧式建筑夜景与运河倒影\",\"tip\":\"使用三脚架长曝光效果更佳\"},{\"time\":\"第2天 06:00\",\"spotName\":\"滨海路\",\"activity\":\"北大桥观景台拍摄日出与海岸线\",\"tip\":\"清晨风大，注意保暖与设备防潮\"},{\"time\":\"第2天 10:00\",\"spotName\":\"金石滩国家旅游度假区\",\"activity\":\"拍摄龟裂石等海蚀地质奇观\",\"tip\":\"退潮时礁石裸露更多，提前查潮汐表\"}]','llm','2026-12-12 18:19:55'),(5,6,'免费景点一日游',1,'[{\"time\":\"09:00\",\"spotName\":\"星海广场\",\"activity\":\"广场漫步、看百年城雕与海鸥\",\"tip\":\"广场很大，建议穿舒适的鞋\"},{\"time\":\"11:30\",\"spotName\":\"滨海路\",\"activity\":\"徒步燕窝岭段，沿途多个观景台看海\",\"tip\":\"全程较长，可分段乘坐公交接驳\"},{\"time\":\"18:30\",\"spotName\":\"东港威尼斯水城\",\"activity\":\"看夜景灯光与音乐喷泉\",\"tip\":\"海边夜风凉，带一件外套\"}]','llm','2026-12-12 18:19:55'),(6,7,'发现王国欢乐一日游',1,'[{\"time\":\"09:30\",\"spotName\":\"大连发现王国\",\"activity\":\"开园直奔过山车与大摆锤热门项目\",\"tip\":\"提前下载园区地图，先玩排队长的项目\"},{\"time\":\"15:00\",\"spotName\":\"大连发现王国\",\"activity\":\"观看花车巡游与实景演出\",\"tip\":\"巡游路线固定，提前在路边占位\"},{\"time\":\"19:30\",\"spotName\":\"大连发现王国\",\"activity\":\"夜场灯光秀与烟花表演\",\"tip\":\"夜场票需单独购买，留意返程交通\"}]','llm','2026-12-12 18:19:55'),(7,8,'海岛度假两日游',2,'[{\"time\":\"第1天 10:00\",\"spotName\":\"棒棰岛\",\"activity\":\"海水浴场游泳、黑松林里野餐\",\"tip\":\"岛上补给少，自备食物与防晒用品\"},{\"time\":\"第1天 16:00\",\"spotName\":\"滨海路\",\"activity\":\"棒棰岛段栈道散步看晚霞\",\"tip\":\"傍晚蚊虫较多，备好驱蚊液\"},{\"time\":\"第2天 09:30\",\"spotName\":\"金石滩国家旅游度假区\",\"activity\":\"黄金海岸踏浪、参观地质公园\",\"tip\":\"沙滩紫外线强，注意防晒补水\"}]','llm','2026-12-12 18:19:55'),(8,2,'大连经典三日游',3,'[{\"time\":\"第1天 09:00\",\"spotName\":\"星海广场\",\"activity\":\"打卡城市地标、海边喂海鸥\",\"tip\":\"节假日人多，建议早到\"},{\"time\":\"第2天 09:00\",\"spotName\":\"老虎滩海洋公园\",\"activity\":\"极地馆与欢乐剧场全天游玩\",\"tip\":\"园内餐饮较贵，可自带简餐\"},{\"time\":\"第3天 09:00\",\"spotName\":\"金石滩国家旅游度假区\",\"activity\":\"地质公园看海蚀奇观，下午沙滩休闲\",\"tip\":\"距市区较远，建议乘轻轨前往\"}]','llm','2026-12-12 18:19:55');
/*!40000 ALTER TABLE `wang_trips` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `wang_users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `wang_users` (
  `wang_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `wang_username` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '用户名',
  `wang_password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '密码哈希，格式 scrypt$saltHex$hashHex',
  `wang_nickname` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '昵称',
  `wang_avatar` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '头像本地路径',
  `wang_role` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'user' COMMENT '角色：user/admin',
  `wang_preferences` text COLLATE utf8mb4_unicode_ci COMMENT '偏好标签权重 JSON',
  `wang_created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`wang_id`),
  UNIQUE KEY `wang_uk_username` (`wang_username`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `wang_users` WRITE;
/*!40000 ALTER TABLE `wang_users` DISABLE KEYS */;
INSERT INTO `wang_users` VALUES (1,'admin','scrypt$cec160cdc331a46591684fc4ea63a3c9$c2c7ad5f4d8c9f45f26677b6b0632570aad8e1471b2b92a0b74a89903d72872a99181ad544846a2b57d6002d6aa98232a937bb44a3a5a77d08c0662b25c66e9f','管理员','/images/wang_avatar_admin.png','admin','{\"海滨\":2,\"亲子\":1}','2026-12-12 18:19:55'),(2,'wang_haifeng','scrypt$cc282b29ebd151a88ab852d3ee433609$abcda439f7ca26df3bcf4bf59c7d39bc6f74c0c0ea8ef67a6e5ae081a2193b0df62d67bf080d6f950a648650ec0234c6ac7b5882216c38979e89e37259a483ab','海风','/images/wang_avatar_haifeng.png','user','{\"海滨\":3,\"摄影\":2}','2026-12-12 18:19:55'),(3,'wang_xiaoyu','scrypt$ea79b1633016adbf906921cbfd54b74c$18ab59f4dc433d064bac7104dcef494891a8b21d2f5fa945fc5cf8da3b91dca0b0535243c9135cbb56dbccacb8f7951da09c9c4a1da29fea073ba904b1336035','小鱼','/images/wang_avatar_xiaoyu.png','user','{\"亲子\":3,\"乐园\":2}','2026-12-12 18:19:55'),(4,'wang_laoliu','scrypt$34ebc1a9d160ceb566939e65f7ef4c7e$97c8239f4f893e9734095d7ca8474bb524e5e2a69703d697dec66c10bdb8d02f79c846b7a3aa2beec0c5f98b4b480d5601ea2535c8e6b1b4e87d5725c3e55237','老刘','/images/wang_avatar_laoliu.png','user','{\"历史\":3,\"海岛\":1}','2026-12-12 18:19:55'),(5,'wang_meimei','scrypt$4ab3547cefee167f079e1793ca80ea8c$260db3e6b2a80b81dd1a9a0f84a14d93bb11b8aa81b56dacbe4102e58c5b81df038c9151de236416f50fffda36de14baa51d30f4f8a07b63ac0eed9ed95ce327','美美','/images/wang_avatar_meimei.png','user','{\"摄影\":3,\"海滨\":2}','2026-12-12 18:19:55'),(6,'wang_dalian','scrypt$3d8fb77bafe063e24fde84dee5b14f0e$a72686946de3cfbb4029fc24303ef957204881e53ce19c71b41e144f0c5562fad890be72fc95a450d7c505d8e9f4fe357f92fb49cf3cb892ff59e12d8d9d88c7','大连通','/images/wang_avatar_dalian.png','user','{\"免费\":2,\"海滨\":2,\"历史\":1}','2026-12-12 18:19:55'),(7,'wang_sunny','scrypt$bd5b7f80fdac0f3ab3e1c713e33f347b$48d3328c9c7781e0aac1dc2f279790a4be9a44b7af0e8724677c1afd4d12789fef19d5ab1e069508e9551af4476c3617ca3e10e22b1c5322214ba8d8cd9ec5e9','阳光','/images/wang_avatar_sunny.png','user','{\"乐园\":3,\"亲子\":2}','2026-12-12 18:19:55'),(8,'wang_trip','scrypt$534906b4dd142e66da625b9b274a04e9$b1e6c1455d385fb06820904049eba7ee32a5544dc95ffa7b54b7682a0f1b863ed6fe3667aa86f80e54c60edc65006c4d03c2f5515fe2a255d2f3885e2b22278e','旅行家','/images/wang_avatar_trip.png','user','{\"海岛\":3,\"历史\":2}','2026-12-12 18:19:55');
/*!40000 ALTER TABLE `wang_users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

