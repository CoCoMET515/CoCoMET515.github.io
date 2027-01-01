---
layout: article
title: curl의 시각화
tags:
  - 미분방정식
mathjax: true
aside:
  toc: true
sidebar:
  nav: math
---

## 3차원 속 면(산맥)의 식

$$dz = \frac{\partial z}{\partial x}\,dx + \frac{\partial z}{\partial y}\,dy$$

$$M = \frac{\partial z}{\partial x},\quad N = \frac{\partial z}{\partial y}$$
 z를 위치에너지라고 보면 산맥이 그려질 수 있다.  $$\vec{v}=(M,N)$$에서 $\vec{v}$는 반중력 구슬이 올라가는 방향이다.

## 컬이 0인경우
$$\dfrac{\partial M}{\partial y}=\dfrac{\partial N}{\partial x}$$. 3차원 면의 컬은 0이다. 3차원 면을 rowpoly스타일 4각형으로 나누면 이해가 쉽다.

<iframe src="/demos/curl-zero-four-points.html" title="네 점으로 보는 컬 0 시뮬레이터" width="100%" height="1320" style="border:0"></iframe>

<img src="/photos/mycrujde0-0we9.png" alt="사진" width="1600" height="883" loading="lazy">
