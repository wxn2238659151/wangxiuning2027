/**
 * 姓名：王秀宁 | 学号：24001010629 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 *
 * 景点推荐算法 —— 标签加权 Jaccard 相似度
 * 暴露全局对象 window.WangRecommend：
 *   wang_recommendSpots(wang_userTags, wang_spots, wang_topN)
 *   wang_similarBySpot(wang_spot, wang_spots, wang_topN)
 */

(function (wang_window) {
  'use strict';

  /**
   * 计算单个景点的加权 Jaccard 得分。
   * score = Σ(用户权重 × 景点权重) / Σ(max(用户权重, 景点权重))
   * 分子只累加交集，分母累加并集（任一权重为 0 时 max 结果仍计入分母）。
   * @param {object} wang_userTags 用户偏好 { 标签: 权重 }
   * @param {object[]} wang_tags 景点标签数组
   * @param {object} wang_tagWeights 景点标签权重（可选）
   * @returns {number} 相似度得分
   */
  function wang_calcScore(wang_userTags, wang_tags, wang_tagWeights) {
    var wang_user = wang_userTags || {};
    var wang_spotTags = Array.isArray(wang_tags) ? wang_tags : [];
    var wang_weights = wang_tagWeights && typeof wang_tagWeights === 'object' ? wang_tagWeights : {};
    var wang_union = {};
    var wang_numerator = 0;
    var wang_denominator = 0;

    Object.keys(wang_user).forEach(function (wang_tag) {
      if (Number(wang_user[wang_tag]) > 0) {
        wang_union[wang_tag] = true;
      }
    });
    wang_spotTags.forEach(function (wang_tag) {
      wang_union[wang_tag] = true;
    });

    Object.keys(wang_union).forEach(function (wang_tag) {
      var wang_userWeight = Number(wang_user[wang_tag]) || 0;
      var wang_spotWeight = Number(wang_weights[wang_tag]);
      if (!isFinite(wang_spotWeight) || wang_spotWeight <= 0) {
        wang_spotWeight = wang_spotTags.indexOf(wang_tag) >= 0 ? 1 : 0;
      }
      if (wang_userWeight > 0 && wang_spotWeight > 0) {
        wang_numerator += wang_userWeight * wang_spotWeight;
      }
      wang_denominator += Math.max(wang_userWeight, wang_spotWeight);
    });

    return wang_denominator > 0 ? wang_numerator / wang_denominator : 0;
  }

  /**
   * 按用户标签偏好推荐景点。
   * @param {object} wang_userTags 用户偏好 { 标签: 权重 }
   * @param {object[]} wang_spots 候选景点列表
   * @param {number} [wang_topN=5] 返回数量
   * @returns {object[]} 按得分降序、过滤 0 分，元素带 _score
   */
  function wang_recommendSpots(wang_userTags, wang_spots, wang_topN) {
    var wang_limit = typeof wang_topN === 'number' && wang_topN > 0 ? wang_topN : 5;
    var wang_candidates = Array.isArray(wang_spots) ? wang_spots : [];
    var wang_scored = [];

    wang_candidates.forEach(function (wang_spot) {
      if (!wang_spot) {
        return;
      }
      var wang_score = wang_calcScore(
        wang_userTags,
        wang_spot.wang_tags,
        wang_spot.wang_tagWeights
      );
      if (wang_score > 0) {
        var wang_item = {};
        Object.keys(wang_spot).forEach(function (wang_key) {
          wang_item[wang_key] = wang_spot[wang_key];
        });
        wang_item._score = Math.round(wang_score * 1000) / 1000;
        wang_scored.push(wang_item);
      }
    });

    wang_scored.sort(function (wang_a, wang_b) {
      return wang_b._score - wang_a._score;
    });

    return wang_scored.slice(0, wang_limit);
  }

  /**
   * 以某个景点的标签构造偏好向量，推荐相似景点。
   * @param {object} wang_spot 当前景点
   * @param {object[]} wang_spots 候选景点列表
   * @param {number} [wang_topN=3] 返回数量
   * @returns {object[]} 相似景点（排除自身，带 _score）
   */
  function wang_similarBySpot(wang_spot, wang_spots, wang_topN) {
    if (!wang_spot) {
      return [];
    }
    var wang_pref = {};
    var wang_tags = Array.isArray(wang_spot.wang_tags) ? wang_spot.wang_tags : [];
    wang_tags.forEach(function (wang_tag) {
      wang_pref[wang_tag] = 1;
    });

    var wang_others = (Array.isArray(wang_spots) ? wang_spots : []).filter(function (wang_item) {
      return wang_item && String(wang_item.wang_id) !== String(wang_spot.wang_id);
    });

    return wang_recommendSpots(wang_pref, wang_others, wang_topN);
  }

  wang_window.WangRecommend = {
    wang_recommendSpots: wang_recommendSpots,
    wang_similarBySpot: wang_similarBySpot,
    wang_calcScore: wang_calcScore
  };
})(window);
