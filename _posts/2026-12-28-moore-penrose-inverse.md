---
layout: article
title: 무어-펜로스 역행렬
mathjax: true
aside:
  toc: true
sidebar:
  nav: math
tags: []
---

역행렬이 없는 행렬에도 역행렬 노릇을 하는 행렬이 하나씩 있다. 이것이 **무어-펜로스 역행렬** $$A^+$$다. [특이값 분해](/2026/12/25/post-1798180519173.html) $$A=U\Sigma V^T$$를 알면 바로 구할 수 있다.

$$A^+=V\Sigma^+U^T$$

## AᵀA와 A⁺A

$$A$$가 $$3\times3$$ 행렬이고 $$\sigma_1,\sigma_2,\sigma_3$$가 모두 $$0$$이 아닐 때, $$\Sigma$$와 그 유사역행렬 $$\Sigma^+$$는 다음과 같다.

$$\Sigma=\begin{pmatrix}\sigma_1&0&0\\0&\sigma_2&0\\0&0&\sigma_3\end{pmatrix}$$

$$\Sigma^+=\begin{pmatrix}\frac{1}{\sigma_1}&0&0\\0&\frac{1}{\sigma_2}&0\\0&0&\frac{1}{\sigma_3}\end{pmatrix}$$

<iframe src="/demos/svd-ata.html" title="AᵀA와 A⁺A의 여섯 단계" width="100%" height="760" style="border:0"></iframe>

## 3×2 행렬과 최소제곱해

행렬이 정사각형이 아니거나 특이값에 $$0$$이 있으면 $$Ax=y$$를 정확히 풀지 못할 수 있다. 이때는 오차 $$\|y-Ax\|$$가 가장 작은 최소제곱해 $$\hat x$$를 구한다.

<iframe src="/demos/svd-3x2.html" title="3×2 SVD와 최소제곱해" width="100%" height="900" style="border:0"></iframe>

두 경우 모두 해는 SVD로 구한다.

$$\hat x=A^+y,\qquad A^+=V\Sigma^+U^T$$

### Σ가 정사각형이 아닐 때의 Σ⁺

$$\Sigma$$를 전치하고, $$0$$이 아닌 특이값만 역수로 바꾼다. $$0$$은 $$0$$으로 둔다.

$$3\times2$$이면 $$\Sigma^+$$는 $$2\times3$$이고, 셋째 성분을 버린다. (a)가 이 경우다.

$$\Sigma=\begin{pmatrix}\sigma_1&0\\0&\sigma_2\\0&0\end{pmatrix}$$

$$\Sigma^+=\begin{pmatrix}\frac{1}{\sigma_1}&0&0\\0&\frac{1}{\sigma_2}&0\end{pmatrix}$$

$$2\times3$$이면 $$\Sigma^+$$는 $$3\times2$$이고, 셋째 성분을 $$0$$으로 채운다. 그래서 여러 해 중 가장 짧은 해가 나온다.

$$\Sigma=\begin{pmatrix}\sigma_1&0&0\\0&\sigma_2&0\end{pmatrix}$$

$$\Sigma^+=\begin{pmatrix}\frac{1}{\sigma_1}&0\\0&\frac{1}{\sigma_2}\\0&0\end{pmatrix}$$

정사각형이어도 특이값에 $$0$$이 있으면 그 자리는 $$0$$이다. (c)는 $$\sigma_3=0$$이라 다음과 같다.

$$\Sigma=\begin{pmatrix}\sigma_1&0&0\\0&\sigma_2&0\\0&0&0\end{pmatrix}$$

$$\Sigma^+=\begin{pmatrix}\frac{1}{\sigma_1}&0&0\\0&\frac{1}{\sigma_2}&0\\0&0&0\end{pmatrix}$$

## A⁺가 y를 최소제곱해로 옮기는 과정

$$A^+=V\Sigma^+U^T$$를 $$y$$에 차례로 곱하면 오차가 어디에서 사라지는지 보인다. (a) 3×2의 예시다.

<iframe src="/demos/svd-pinv.html" title="A⁺가 y를 x̂로 옮기는 과정" width="100%" height="860" style="border:0"></iframe>

## Σ⁺는 행렬 두 개로 나뉜다

$$\Sigma^+=D^{-1}P$$

<iframe src="/demos/matmul.html?sigma" title="세워서 보는 행렬곱" width="100%" height="620" style="border:0"></iframe>

- **$$P$$ (누름)**: 먼저 적용된다. $$u_3$$ 방향의 오차를 버린다.
- **$$D^{-1}$$ (신축)**: 남은 두 숫자를 $$\sigma_1=\sqrt3,\ \sigma_2=1$$로 나눈다.

## 해가 여러 개일 때

위는 (a) 3×2의 경우라서 해가 하나다. (c)처럼 $$\sigma_3=0$$이면 $$v_3$$ 방향으로 움직여도 오차가 같아서 해가 여러 개다. $$A^+$$는 그 방향 성분을 $$0$$으로 두기 때문에 가장 짧은 해를 고른다.
