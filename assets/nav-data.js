/* Shared Course Navigation Manifest for NJU 自动控制原理II / 现代控制理论 */
window.MCT_COURSE = {
  title: "现代控制理论讲义",
  courseCode: "自动控制原理 II",
  term: "2026-2027 学年 · 南京大学工程管理学院",
  instructor: "李华雄 (Huaxiong Li)",
  examInfo: "期末考试：1月4日 14:00–16:00 · 仙II-304 · 共 7 道大题（题型同平时作业）",
  groups: [
    {
      name: "前置基础 · 绪论与线性代数工具箱",
      shortName: "第 0 章 · 基础",
      items: [
        {
          id: "00",
          href: "lectures/00.html",
          shortTitle: "00 绪论与线性代数速成",
          title: "00 现代控制理论绪论与零基础线性代数工具箱",
          summary: "经典控制 vs 现代控制对比、矩阵求逆/秩/特征值、相似变换与约当块、二次型 Sylvester 判据与凯莱-哈密顿定理。",
          meta: "绪论 + 线代复习 · 12 图",
          demos: 0
        }
      ]
    },
    {
      name: "核心主线（第 1–3 章）· 建模、求解与能控能观",
      shortName: "第 1–3 章 · 分析",
      items: [
        {
          id: "01",
          href: "lectures/01.html",
          shortTitle: "01 状态空间表达式",
          title: "01 控制系统的状态空间表达式",
          summary: "【掌握】物理机理建模、结构图/传函实现（含零点与无零点）、非奇异线性变换与约当标准形、由状态空间求传递函数阵；【了解】离散/时变/非线性表达式。",
          meta: "第1章 · 166 页 · 4 项掌握",
          demos: 1
        },
        {
          id: "02",
          href: "lectures/02.html",
          shortTitle: "02 状态方程的解与 e^(At)",
          title: "02 控制系统状态空间表达式的解",
          summary: "【掌握】齐次与非齐次状态方程求解、状态转移矩阵 e^(At) 四大计算法（拉氏/约当/凯莱-哈密顿/级数）、状态转移矩阵反求 A 与状态响应；【了解】时变解与离散化。",
          meta: "第2章 · 161 页 · 3 项掌握",
          demos: 1
        },
        {
          id: "03",
          href: "lectures/03.html",
          shortTitle: "03 能控性、能观性与结构分解",
          title: "03 线性控制系统的能控性与能观性",
          summary: "【掌握】定义、秩判据与约当判据、离散能控能观、对偶原理、四种标准形构造、能控/能观/Kalman 结构分解与最小实现；【了解】Gramian 与时变判据。",
          meta: "第3章 · 189 页 · 6 项掌握",
          demos: 1
        }
      ]
    },
    {
      name: "核心主线（第 4–6 章）· 稳定性、综合与最优控制",
      shortName: "第 4–6 章 · 综合",
      items: [
        {
          id: "04",
          href: "lectures/04.html",
          shortTitle: "04 稳定性与李雅普诺夫方法",
          title: "04 稳定性与李雅普诺夫 (Lyapunov) 方法",
          summary: "【掌握】李氏第一法（平衡点线性化）、李氏第二法（正定性与 Sylvester 判据）、克拉索夫斯基法、变量梯度法；【了解】线性连续/离散李氏方程。",
          meta: "第4章 · 112 页 · 4 项掌握",
          demos: 1
        },
        {
          id: "05",
          href: "lectures/05.html",
          shortTitle: "05 极点配置、解耦与观测器",
          title: "05 线性定常系统的综合（状态反馈与观测器）",
          summary: "【掌握】状态反馈极点配置、状态反馈镇定、MIMO 积分型解耦与前馈解耦、全维观测器、降维观测器及结构图；【了解】带观测器闭环分离特性。",
          meta: "第5章 · 144 页 · 5 项掌握",
          demos: 1
        },
        {
          id: "06",
          href: "lectures/06.html",
          shortTitle: "06 最优控制（变分法核心）",
          title: "06 最优控制：连续系统变分法核心精讲",
          summary: "【掌握】连续系统最优控制中的变分法（泛函变分、欧拉方程、哈密顿函数、正则方程、控制方程与三类终端横截条件）；【了解】动态规划；【扩展】极小值原理与 LQR。",
          meta: "第6章 · 113 页 · 1 项核心掌握",
          demos: 1
        }
      ]
    },
    {
      name: "作业全解、教材好题与期末 7 大题冲刺",
      shortName: "作业与期末冲刺",
      items: [
        {
          id: "homework",
          href: "lectures/homework.html",
          shortTitle: "★ 作业全解 + 教材精选好题",
          title: "★ 第 1–6 章作业习题册全解 + 刘豹教材精选好题宝典",
          summary: "完整收录作业习题册全部原题与原图，外加刘豹第 3 版教材精选高危好题（含克拉索夫斯基、零极点对消、单摆线性化、状态反馈解耦等），逐题分步零基础详解。",
          meta: "全部作业 + 12 道教材好题",
          demos: 0,
          isExam: true
        },
        {
          id: "exam-prep",
          href: "lectures/exam-prep.html",
          shortTitle: "★ 期末大纲 80 页与 7 题冲刺",
          title: "★ 期末考试大纲 23 项“掌握”清单 + 7 大题万能考场模板",
          summary: "严格对照 80 页期末复习大纲 PPT，提炼 1–6 章全部 23 项“掌握”核心、7 道大题必考题型拆解、考场手算防坑清单与公式速查总表。",
          meta: "1月4日 14:00 仙II-304 · 7 题",
          demos: 0,
          isExam: true
        }
      ]
    }
  ]
};
