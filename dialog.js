// 加载中的遮罩层
function addOverlay() {
	// 如果之前已经添加，先清理
	document.getElementById('executing-overlay')?.remove();

	// 创建遮罩层
	const overlay = document.createElement('div');
	overlay.id = 'executing-overlay';
	overlay.style.position = 'fixed';
	overlay.style.top = 0;
	overlay.style.left = 0;
	overlay.style.width = '100vw';
	overlay.style.height = '100vh';
	overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.3)';
	overlay.style.zIndex = 9999;
	overlay.style.display = 'flex';
	overlay.style.alignItems = 'center';
	overlay.style.justifyContent = 'center';

	// 创建中间弹窗
	const box = document.createElement('div');
	box.style.background = 'white';
	box.style.padding = '30px 50px';
	box.style.borderRadius = '10px';
	box.style.boxShadow = '0 2px 10px rgba(0,0,0,0.2)';
	box.style.display = 'flex';
	box.style.flexDirection = 'column';
	box.style.alignItems = 'center';

	// 添加文字
	const text = document.createElement('div');
	text.innerText = '执行中...';
	text.style.fontSize = '18px';
	text.style.fontWeight = 'bold';
	text.style.marginTop = '15px';

	// 创建转圈加载动画
	const spinner = document.createElement('div');
	spinner.style.width = '40px';
	spinner.style.height = '40px';
	spinner.style.border = '4px solid #ccc';
	spinner.style.borderTop = '4px solid #3498db';
	spinner.style.borderRadius = '50%';
	spinner.style.animation = 'spin 1s linear infinite';

	// 添加动画样式到页面
	const style = document.createElement('style');
	style.textContent = `
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
    `;
	document.head.appendChild(style);

	// 组装并插入页面
	box.appendChild(spinner);
	box.appendChild(text);
	overlay.appendChild(box);
	document.body.appendChild(overlay);
}

//完成的弹窗
function showAnimatedPopup(title, mode) {
	return new Promise((resolve) => {
		// 创建遮罩层
		const overlay = document.createElement('div');
		overlay.id = 'animated-popup-overlay';
		overlay.style.position = 'fixed';
		overlay.style.top = 0;
		overlay.style.left = 0;
		overlay.style.width = '100vw';
		overlay.style.height = '100vh';
		overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.4)';
		overlay.style.zIndex = 9999;
		overlay.style.display = 'flex';
		overlay.style.justifyContent = 'center';
		overlay.style.alignItems = 'flex-start'; // 顶部对齐
		overlay.style.overflow = 'hidden';

		// 弹窗容器
		const popup = document.createElement('div');
		popup.style.height = '40vh';
		popup.style.width = '30vw'
		popup.style.textAlign = 'center';
		popup.style.marginTop = '50px'; // 初始距离顶部偏移
		popup.style.backgroundColor = 'white';
		popup.style.padding = '20px 30px';
		popup.style.borderRadius = '10px';
		popup.style.boxShadow = '0 5px 20px rgba(0,0,0,0.3)';
		popup.style.fontSize = '16px';
		popup.style.transform = 'translateY(-200px)';
		popup.style.transition = 'transform 0.5s ease';

		// 文本内容
		const text = document.createElement('div');
		text.innerText = title;
		text.style.marginBottom = '15px';

		// 按钮
		const button = document.createElement('button');
		button.innerText = '关闭';
		button.style.padding = '8px 16px';
		button.style.backgroundColor = '#007bff';
		button.style.color = 'white';
		button.style.border = 'none';
		button.style.borderRadius = '5px';
		button.style.cursor = 'pointer';

		// 按钮事件
		button.onclick = () => {
			if (mode != 'before') {
				if (window.confirm("点击确定将会清除记录，确定已经复制好了吗？")) {
					chrome.storage.local.remove('phoneData', function () {
						console.log('已清除 phoneData');
					});
				}
			}
			// 关闭动画
			popup.style.transform = 'translateY(-40vh)';
			// 动画结束后删除
			setTimeout(() => {
				overlay.remove();
			}, 500);
			resolve('ok'); // 弹窗关闭后执行 resolve
		};

		// 文本域
		const textarea = document.createElement('textarea');
		textarea.id = 'dynamic-textarea';
		textarea.rows = 10; // 设置可见的行数
		textarea.cols = 50; // 设置可见的列数（宽度）
		textarea.style.zIndex = 10000;
		textarea.style.padding = '10px';
		textarea.style.fontSize = '16px';
		textarea.style.border = '1px solid #ccc';
		textarea.style.borderRadius = '6px';
		textarea.style.boxShadow = '0 2px 10px rgba(0,0,0,0.2)';
		textarea.style.resize = 'both'; // 可调整大小
		chrome.storage.local.get('phoneData', (r) => {
			let result = r.phoneData
			textarea.value = result.join('\n');
		})


		// 组装 DOM
		popup.appendChild(text);
		popup.appendChild(textarea);
		popup.appendChild(button);
		overlay.appendChild(popup);
		document.body.appendChild(overlay);

		// 启动弹入动画（需要等元素挂载）
		requestAnimationFrame(() => {
			popup.style.transform = 'translateY(0)';
		});
	});
}