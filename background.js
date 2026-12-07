
// 添加右键菜单
chrome.runtime.onInstalled.addListener(() => {
	chrome.contextMenus.create({
		id: "getRightClickElement",
		title: "FB后台提取手机号",
		contexts: ["all"]
	});
});

// 监听右键点击
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
	if (info.menuItemId === "getRightClickElement") {
		if (!tab?.id || !tab.url?.startsWith("https://business.facebook.com/")) {
			return;
		}
		await chrome.scripting.executeScript({
			target: { tabId: tab.id },
			files: ["dialog.js"]
		});

		chrome.scripting.executeScript({
			target: { tabId: tab.id },
			func: runExtraction
		});
	}
});

// 这段函数会被注入页面执行
async function runExtraction() {
	function sleep(ms) {
		return new Promise(resolve => setTimeout(resolve, ms));
	}

	// 检查聊天记录是否加载
	function checkLoaded() {
		let ele = document.querySelector('svg.x1ka1v4i.x7v9bd0.x1esw782.xa4qsjk.xxymvpz')
		if (ele) {
			return false;
		} else {
			return true
		}
	}

	async function getPhoneNumber(onClickEl, seekContainerEl) {
		let result = []
		
		addOverlay(); // 添加遮罩层

		let profileLink = ''
		let profileLinkEl

		let crrentEle = onClickEl
		let nextEle = crrentEle.nextElementSibling;
		//从目录下面的第一个用户开始, 往下遍历, 直到遇到不是用户的元素, 结束
		while (true) {
			let ele = nextEle
			let className
			try {
				crrentEle = ele
				nextEle = crrentEle.nextElementSibling;
				className = ele.firstChild?.className || ele.firstChild?.firstChild?.className || ''
			} catch {
				document.getElementById('executing-overlay')?.remove();
				showAnimatedPopup('找不到下一个元素，显示目前提取的号码')
			}

			// 识别用户元素的关键标记
			if (className === 'user_item_container') {
				//已读用户名字元素
				let nameEl = ele.querySelector('.x1vvvo52.x1fvot60.xxio538.xbsr9hj.xuxw1ft.x6ikm8r.x10wlt62.xlyipyv.x1mzt3pk.x1vvkbs.x13faqbe.x1fcty0u.xeuugli.x12nagc') || ele.querySelector('.folder_name_container');
				//未读用户
				if (!nameEl) nameEl = ele.querySelector('.x1vvvo52.x1fvot60.xxio538.xbsr9hj.xuxw1ft.x6ikm8r.x10wlt62.xlyipyv.x1mzt3pk.x1vvkbs.x13faqbe.x117nqv4.xeuugli.x12nagc')
				if (!nameEl) continue;



				let userName = nameEl.textContent;

				nameEl.click();
				let waitTime = Math.floor(Math.random() * (5000 - 1000 + 1)) + 1000
				await sleep(waitTime); // 随机等待1-5秒
				// 检查页面是否加载完成
				for (let i = 0; i < 2; i++) {
					while (!checkLoaded()) {
						await sleep(1000);
					}
					try {
						profileLinkEl = document.querySelector('.x1ey2m1c.x5yr21d.xu96u03.x1n2onr6.x3m8u43.x13vifvy').querySelector('a[target="_blank"]')
						if (!profileLinkEl) {
							profileLinkEl = document.querySelector('x1vvvo52.x1uxerd5.x1xlr1w8.xrohxju.xbsr9hj.xq9mrsl.x1yc453h.x1mzt3pk.x1vvkbs.x13faqbe.xeuugli')
							if (profileLinkEl) {
								profileLink = '封号'
							}
						} else {
							while (profileLinkEl.href == profileLink) {
								await sleep(100)
								profileLinkEl = document.querySelector('.x1ey2m1c.x5yr21d.xu96u03.x1n2onr6.x3m8u43.x13vifvy').querySelector('a[target="_blank"]')
							}
							profileLink = profileLinkEl.href
						}
						break
					} catch (error) {
						if (i == 1) {
							alert('窗口太小，无法获取线索链接，请尝试放大窗口');
							chrome.storage.session.remove('phoneData', function () {
							});
							document.getElementById('executing-overlay')?.remove();
							return 0
						} else {
							await sleep(2000)
							continue
						}
					}
				}
				

				// 加载消息
				let msgArea = document.querySelector('#ig-msg-area');
				if (!msgArea) continue;
				let scrollEle = msgArea.querySelector('.x2atdfe.xb57i2i.x1q594ok.x5lxg6s.x78zum5.xdt5ytf.x1n2onr6.x1ja2u2z.xw2csxc.x1odjw0f.xh8yej3.x5yr21d')
				let count = 0
				while (count < 10) {
					scrollEle.scrollTop -= 2500;
					await sleep(100);
					// 检查页面是否加载完成
					while (!checkLoaded()) {
						await sleep(1000);
					}
					count++
					if (scrollEle.scrollTop <= 0) break
				}

				// 获取来人贴文链接
				let postLinkEle = msgArea.querySelectorAll('a.x1i10hfl.x1qjc9v5.xjbqb8w.xjqpnuy.xc5r6h4.xqeqjp1.x1phubyo.x13fuv20.x18b5jzi.x1q0q8m5.x1t7ytsu.x972fbf.x10w94by.x1qhh985.x14e42zd.x9f619.x1ypdohk.xdl72j9.xdt5ytf.x2lah0s.x3ct3a4.xdj266r.x14z9mp.xat24cr.x1lziwak.x2lwn1j.xeuugli.xexx8yu.xyri2b.x18d9i69.x1c1uobl.x1n2onr6.xggy1nq.x1ja2u2z.x1t137rt.xt0psk2.x1hl2dhg.xt0b8zv.x1vvvo52.x1fvot60.xxio538.x1qsmy5i.xq9mrsl.x1yc453h.x1h4wwuj.x1fcty0u')
				let postLink = ''
				if (postLinkEle.length != 0) {
					postLink = postLinkEle[postLinkEle.length - 1].href
				}
				
				// 获取消息
				for (let msg of Array.from(msgArea.querySelector(':scope > div > div > div > div > div:nth-of-type(2)').children)) {
					if (msg.className === 'x1fqp7bg' && msg.querySelector('span>span')) {
						for (let sub of Array.from(msg.children)) {
							let span = sub.querySelector('span > span');
							let span2 = sub.querySelector('a[href="#"].xogfrqt.x1slwz57.x1bvjpef')
							span = span || span2
							if (span) {
								let text = span.textContent.replace(/[\p{P}\p{S}\s\u3000]/gu, '')
								if (text.match(/^https/)) continue; // 跳过链接
								let matches = text.match(/\d{9,}/g) || []
								if (matches) {
									for (let j of matches) {
										if (j.length < 9) continue; // 确保手机号长度合理
										result.push(`${userName}\t${j}\t${profileLink}\t${postLink}`);
									}

								}
							}
						}
					}
				}
			} else {
				break
			}
			seekContainerEl.scrollTop += 80
			await sleep(100)
			chrome.storage.session.set({ phoneData: result }, () => {
			});
		}
		document.getElementById('executing-overlay')?.remove();
		showAnimatedPopup('整个分类获取完毕，显示目前提取的号码');
	}

	//程序入口
	const el = window._lastRightClickedElement;
	if (!el) {
		return;
	}

	await chrome.storage.session.remove('phoneData');

	let onClickEl = el.closest('[data-rbd-draggable-context-id]');
	if (!onClickEl) {
		alert("未找到右键元素");
		return;
	}

	let seekContainerEl = onClickEl.parentElement.parentElement
	getPhoneNumber(onClickEl, seekContainerEl);
}
