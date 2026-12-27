---
layout: article
title: 쉬운 행렬곱 시뮬레이터
tags:
  - 선형대수
mathjax: true
aside:
  toc: true
sidebar:
  nav: math
---

행렬곱은 외우는 것보다 세워 보는 것이 쉽다. 왼쪽 행렬은 왼쪽에, 오른쪽 행렬은 위에 세우고 숫자를 서로에게 날려 보내면 된다.

## 세워서 곱하기

<iframe src="/demos/matmul.html" title="세워서 보는 행렬곱" width="100%" height="820" style="border:0"></iframe>

1. 두 행렬을 세운다.
2. 같은 높이의 숫자끼리 날아가 만나면 곱해진다.
3. 곱은 밑으로 떨어지고, 떨어진 것을 모두 더하면 그 칸의 값이다.

## 식으로 쓰면

$$(AB)_{ij}=\sum_k a_{ik}\,b_{kj}$$

$$i$$는 왼쪽 벽의 몇 번째 줄인지, $$j$$는 뒷벽의 몇 번째 줄인지, $$k$$는 높이다. 높이를 모두 더해 버리므로 결과에는 $$k$$가 남지 않

## 곱할 수 있는 조건

두 벽의 높이가 같아야 숫자가 빠짐없이 만난다. 그래서 $$A$$의 열 개수와 $$B$$의 행 개수가 같아야 한다.

$$(m\times k)(k\times n)=(m\times n)$$

바닥의 크기는 왼쪽 벽의 폭 $$m$$과 뒷벽의 폭 $$n$$이 정한다.

## 출처

@taekie https://x.com/taekie/status/1706815338359493105
