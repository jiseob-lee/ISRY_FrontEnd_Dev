/************************************************
 * 공통 모듈 선언
 ************************************************/
var util = createCommonUtil();

var mnKeySize = 128;
var mnIterationCount = 10000;
var msSalt = "0c68efe9e3c3a02b3f9f69a08987e4ab";
var msIv = "18b8e16db963ae9bfe9fccbe37d452e0";
var msPassPhrase = "exb6Frame";

/**
 * 쿠키를 설정합니다.
 * 
 * @param {String} psName
 * @param {Strubg} psValue
 * @param {Number} pnExpireDate
 */
function setCookie(psName, psValue, pnExpireDate) {
	var voToday = new Date();
	voToday.setDate(voToday.getDate() + parseInt(pnExpireDate));
	document.cookie = psName + "=" + escape(psValue) + ";path=/;expires=" + voToday.toGMTString() + ";";
}


/**
 * 쿠키를 가져옵니다.
 * @param {String} psName
 */
function getCookie(psName) {
	var vsCookie = document.cookie + ";";

	var vaItems = vsCookie.split(";");
	var vnItemLen = vaItems.length;
	var item = null;
	var voItemInfo = null;
	for (var i = 0; i < vnItemLen; i++) {
		item = vaItems[i];
		voItemInfo = item.split("=");
		if (psName == voItemInfo[0].trim()) {
			return unescape(voItemInfo[1]);
		}
	}
}

function deleteCookie(name) {
	var expireDate = new Date();
	expireDate.setDate(expireDate.getDate() - 1);
	document.cookie = name + "= " + "; expires=" + expireDate.toGMTString() + "; path=/";
}


/************************************************
 * 컨트롤 이벤트
 ************************************************/
/*
 * Body에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	/* 쿠키 설정 */
	var vsCookieId = getCookie("expuid");
	var dsParam = app.lookup("dsParam");
	
	
	console.log("vsCookieId", vsCookieId);
	
	if (!ValueUtil.isNull(vsCookieId)){
		util.DataMap.setValue(app, "dsParam", "USER_ID", vsCookieId);
		app.lookup("cbxRmbr").checked = true;
        app.lookup("ipbUserNm").value = vsCookieId;
		app.lookup("ipbPw").focus();
	} else {
		app.lookup("ipbUserNm").focus();
	}
	
	app.lookup("ipbUserNm").value = "jslee";
	app.lookup("ipbPw").value = "12345";
    //dsParam.setValue("USER_ID", "123");
    //dsParam.setValue("PWD", "123");
    
	util.Control.redraw(app, "grpLoginBd");
	
	//어플리케이션 로케일  조회 (다국어 및 language.json 필요시)
	//app.lookup("subLocale").send();
	
	
	cpr.core.Platform.INSTANCE.registerChannelFunction("callHostMethod", function(data) {
		alert("호출 성공 : " + data);
	});

	util.Submit.send(app, "subPopup", function(pbSuccess) {
		if (pbSuccess) {
			var dsPopupList = app.lookup("dsPopupList");
			if (dsPopupList != null && dsPopupList.getRowCount() > 0) {
				for (var i=0; i < dsPopupList.getRowCount(); i++) {
					
					var dmData = dsPopupList.getRowData(i);
					
					var c = getCookie("noPopup_" + dmData["POPUP_NO"]);
					if (c != null && c == "1") {
						continue;
					}
					
					var popupName = dmData["POPUP_NM"];
				    var width = dmData["POPUP_WDTH_SIZEA_SZ"];
				    var height = dmData["POPUP_VRTICL_SIZEA_SZ"];
				    
				    var initValue = { rowData : dmData };
				    
				    util.Dialog.open(app, "app/itgcms/syscmmn/noticePopup/NoticePopupView", popupName, width, height, function(/*cpr.events.CUIEvent*/ e){
				        
				        /*
				         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
				         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
				         */        
				        /**@type cpr.controls.Dialog*/
				        var dialog = e.control;
				        var returnValue = dialog.returnValue;
				        
				        /*
				         * returnValue 처리
				         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
				         */        
				        if (!ValueUtil.isNull(returnValue)) {
				            
				        }
				        
				    }, initValue);
				}
			}
		}
	});
}

/*
 * 인풋 박스에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트.
 */
function onIpbUserNmKeydown(/* cpr.events.CKeyboardEvent */ e){
	/** 
	 * @type cpr.controls.InputBox
	 */
	var ipbUserNm = e.control;
	
	if (e.keyCode == cpr.events.KeyCode.ENTER){
		app.lookup("ipbPw").focus();
	}
}


/*
 * 인풋 박스에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트.
 */
function onIpbPwKeydown(/* cpr.events.CKeyboardEvent */ e){
	/** 
	 * @type cpr.controls.InputBox
	 */
	var ipbPw = e.control;
	
	if (e.keyCode == cpr.events.KeyCode.ENTER){
		app.lookup("btnLogin").click();
	}
}


/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbxScrtValueChange(/* cpr.events.CValueChangeEvent */ e){
	/** 
	 * @type cpr.controls.CheckBox
	 */
	var vcCbxScrt = e.control;
	
	var vcIpbPw = app.lookup("ipbPw");
	
	if (vcCbxScrt.checked){
		vcIpbPw.secret = true;
	} else {
		vcIpbPw.secret = false;
	}
}


/*
 * "Log In" 버튼(btnLogin)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnLoginClick(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btnLogin = e.control;
	
	//TODO 로그인 관련 Validate 처리를 작성하십시오.
	var dsParam = app.lookup("dsParam");
	var username = dsParam.getValue("USER_ID");
	var pwd = dsParam.getValue("PWD");
	
	if (!util.validate(app, ["ipbUserNm", "ipbPw"])) {
	    return false;
	}

	var vcCbxRmbr = app.lookup("cbxRmbr");
	if (vcCbxRmbr.checked == true) {
		setCookie("expuid", username, 30);
	} else {
		deleteCookie("expuid");
	}
	
//	SSL을 적용 할 수 없는 환경 일경우 파라미터로 랜덤생성된 iv 과 암호화된 값을 전달하고 
// salt값은 사용자 id를 사용하는 방식으로 구현 필요 
//	var iv = CryptoJS.lib.WordArray.random(128/8).toString(CryptoJS.enc.Hex);
//  var salt = CryptoJS.lib.WordArray.random(128/8).toString(CryptoJS.enc.Hex);
    
	//var aesUtil = new AesUtil(mnKeySize, mnIterationCount);
	//var encString = aesUtil.encrypt(msSalt, msIv, msPassPhrase, pwd);
	
	//util.DataMap.setValue(app, "dsParam", "PWD", encString);
	
	//로그인 서브미션 호출;
	util.Submit.send(app, "subLogin", function(pbSuccess) {
		if (pbSuccess) {
			var sublogin = app.lookup("subLogin");
			var appId = sublogin.getMetadata("uri");
			var msg   = sublogin.getMetadata("msg");
			var lastLoginTime = sublogin.getMetadata("lastLoginTime");
			         
            
            if (msg != null && msg != "2") {
                
                alert(msg);
                return;
            
            } else if (msg == "2") {  // 로컬 및 개발서버
                
                /* 메인 화면으로 전환 (SPA 전환) */
                cpr.core.App.load(appId, function(loadedApp){
                    loadedApp.createNewInstance().run();
                    app.dispose();
                });
            
            } else {
                console.log("인증서 로그인을 진행해 주시기 바랍니다.");
                // 인증서 로그인을 진행해 주시기 바랍니다.
                //util.Msg.notify(app, "INF-M013");
                //util.Msg.notify(app, "INF-M005");
                //$.notify("인증서 로그인을 진행해 주시기 바랍니다.", "success");
                
                $.notify('인증서 로그인을 진행해 주시기 바랍니다.', {
                    className: 'success',
                    globalPosition: 'bottom right'
                });
                
            }
            
            
            //if (lastLoginTime != null) {
                //alert("최근 로그인 시간 :\n" + lastLoginTime);
            //}
            
		    /* 메인 화면으로 전환 (SPA 전환) */
			//cpr.core.App.load(appId, function(loadedApp){
				//loadedApp.createNewInstance().run();
				//app.dispose();
			//});


//            var dmLoginResult = app.lookup("dmLoginResult");
//            
//            if (dmLoginResult.getValue("loginResult") == 1) {
//                //alert("로그인에 성공하였습니다.");
//                //location.reload();
//                location.href = "/ISRY_BackEnd/index.do";
//            } else {
//                alert("로그인에 실패하였습니다.");
//            }
		}
	});
}

/*
 * "회원가입" 아웃풋(optJoin)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptJoinClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Output
     */
    var optJoin = e.control;
    
     //location.href = "../memberJoin.do";

    /* 회원가입 화면으로 전환 (SPA 전환) */
//  cpr.core.App.load("app/com/inc/Register", function(loadedApp){
//      loadedApp.createNewInstance().run();
//      app.dispose();
//  });


    var rrno = ""; // 주민등록번호
    var mblTelno = "";  // 휴대전화번호
    var emlAddr = "";  // 이메일 주소

    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/MemberJoin6", "회원가입 신청", 1100, 720, function(e) {
        
        var dialog = e.control;
        
        if (dialog.returnValue != null && dialog.returnValue.indexOf("|") > -1) {
            
            var tmpArr = dialog.returnValue.split("|");
            
        }

    }, {"RRNO" : rrno, "MBL_TELNO" : mblTelno, "EML_ADDR" : emlAddr});
    
}


/*
 * "비밀번호 찾기" 아웃풋(optPw)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptPwClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Output
     */
    var optPw = e.control;
    
    //location.href = "../findPassword.do";
    
    var rrno = ""; // 주민등록번호
    var mblTelno = "";  // 휴대전화번호
    var emlAddr = "";  // 이메일 주소

    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/FindPassword", "비밀번호 찾기", 700, 450, function(e) {
        
        var dialog = e.control;
        
        if (dialog.returnValue != null && dialog.returnValue.indexOf("|") > -1) {
            
            var tmpArr = dialog.returnValue.split("|");
            
        }

    }, {"RRNO" : rrno, "MBL_TELNO" : mblTelno, "EML_ADDR" : emlAddr});
    
}


/*
 * "아이디 찾기" 아웃풋(optId)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptIdClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Output
     */
    var optId = e.control;
    
    //location.href = "../findId.do";
    
    var rrno = ""; // 주민등록번호
    var mblTelno = "";  // 휴대전화번호
    var emlAddr = "";  // 이메일 주소

    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/FindID", "아이디 찾기", 700, 450, function(e) {
        
        var dialog = e.control;
        
        if (dialog.returnValue != null && dialog.returnValue.indexOf("|") > -1) {
            
            var tmpArr = dialog.returnValue.split("|");
            
        }

    }, {"RRNO" : rrno, "MBL_TELNO" : mblTelno, "EML_ADDR" : emlAddr});
    
}


var contextPath = "";

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(/* cpr.events.CEvent */ e){
    //util.Submit.send(app, "subInit");
    util.Submit.send(app, "subInit", function(pbSuccess) {
        if (pbSuccess) {
            var dmContextPath = app.lookup("dmContextPath");
            contextPath = dmContextPath.getValue("contextPath");

  
    cpr.core.ResourceLoader.loadScript(contextPath + "/resource/KDepense7/js/kos-ng.js")
        .then(function(input){
    cpr.core.ResourceLoader.loadScript(contextPath + "/resource/KDepense7/js/kos-ng.config.js")
        .then(function(input){   
    cpr.core.ResourceLoader.loadScript(contextPath + "/js/egovframework/jquery-3.5.1.min.js")
        .then(function(input){
    cpr.core.ResourceLoader.loadScript(contextPath + "/resource/raonnx/cmn/json2.js")
        .then(function(input){
    cpr.core.ResourceLoader.loadScript(contextPath + "/resource/raonnx/cmn/TouchEnNx.js")
        .then(function(input){
    cpr.core.ResourceLoader.loadScript(contextPath + "/resource/raonnx/cmn/TouchEnNx_exproto.js")
        .then(function(input){
    cpr.core.ResourceLoader.loadScript(contextPath + "/resource/raonnx/cmn/TouchEnNx_install.js")
        .then(function(input){
    cpr.core.ResourceLoader.loadScript(contextPath + "/resource/raonnx/cmn/TouchEnNx_daemon.js")
        .then(function(input){
    cpr.core.ResourceLoader.loadScript(contextPath + "/MagicLine4Web/ML4Web/js/ext/jquery-ui.min.js")
        .then(function(input){
    cpr.core.ResourceLoader.loadScript(contextPath + "/MagicLine4Web/ML4Web/js/ext/jquery.blockUI.js")
        .then(function(input){
    cpr.core.ResourceLoader.loadScript(contextPath + "/resource/raonnx/nxWeb/js/nxweb_config.js")
        .then(function(input){
    cpr.core.ResourceLoader.loadScript(contextPath + "/resource/raonnx/nxWeb/js/TouchEnNxWeb_Interface.js")
        .then(function(input){
    cpr.core.ResourceLoader.loadScript(contextPath + "/resource/raonnx/nxWeb/js/TouchEnNxWeb.js")
        .then(function(input){
    cpr.core.ResourceLoader.loadScript(contextPath + "/MagicLine4Web/ML4Web/js/ext/ML_Config.js")
        .then(function(input){
    cpr.core.ResourceLoader.loadScript(contextPath + "/resource/raonnx/cmn/TouchEnNx_loader.js")
        .then(function(input){
            start();
    });
    });
    });
    });
    });
    });
    });
    });
    });
    });
    });
    });
    });
    });
    });
        
    }
  });
}


function start(){
    // 앱 시작 코드
} 

/*
 * "Button" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
	var btn1 = e.control;
		// 임베디드 페이지 내의 글로벌 함수를 호출
	app.lookup("embpage1").callClientFunction('add', [1, 2])
		.then(function(input) {
			alert(input);
		});
}

var isResultShown = false;

function doSignData(num) {
    
    console.log("num", num);
    
    var signData = $("#signData").val();
    
    if (signData.length < 1) {
        alert('폼 데이터를 입력하세요.');
        $("#signData").focus();
        return;
    }
    
    var ipbUserNm = app.lookup("ipbUserNm");
    
    
    if (num == 1) {  // 인증서 인증(로그인)
    	
        document.reqForm.signType.value = "2";
    	
    } else if (num == 2) {  // 인증서 (재)등록
    	
    	document.reqForm.signType.value = "1";
    	document.reqForm.loginId.value = ipbUserNm.value;
    	
    	if (document.reqForm.loginId.value == null || document.reqForm.loginId.value == "") {
    		alert("인증서 (재)등록을 위하여 아이디를 입력해주시기 바랍니다.");
    		return;
    	}
    	
    } else if (num == 3) {  // 인증서 삭제
    	
        document.reqForm.signType.value = "3";
        document.reqForm.loginId.value = ipbUserNm.value;
        
    	if (document.reqForm.loginId.value == null || document.reqForm.loginId.value == "") {
    		alert("인증서 삭제를 위하여 아이디를 입력해주시기 바랍니다.");
    		return;
    	}
    	
    } else if (num == 4) {  // 금융 인증서 인증(로그인)
        
        document.reqForm.signType.value = "5";
        
    } else if (num == 5) {  // 금융 인증서 (재)등록
        
        document.reqForm.signType.value = "4";
        document.reqForm.loginId.value = ipbUserNm.value;
        
        if (document.reqForm.loginId.value == null || document.reqForm.loginId.value == "") {
            alert("인증서 (재)등록을 위하여 아이디를 입력해주시기 바랍니다.");
            return;
        }
        
    } else if (num == 6) {  // 금융 인증서 삭제
        
        document.reqForm.signType.value = "6";
        document.reqForm.loginId.value = ipbUserNm.value;
        
        if (document.reqForm.loginId.value == null || document.reqForm.loginId.value == "") {
            alert("인증서 삭제를 위하여 아이디를 입력해주시기 바랍니다.");
            return;
        }
        
    }

	//alert("loginId : " + document.reqForm.loginId.value);
    //console.log("num", num);
    
    if (num == 1 || num == 2 || num == 3) {
        document.reqForm.signOrigin.value = document.reqForm.signData.value;
        magicline.uiapi.MakeSignData( signData, null, mlCallBack);
        
    } else if (num == 4 || num == 5 || num == 6) { // 금융 인증서 로그인
        document.reqForm.signOrigin.value = document.reqForm.signData.value;
        magicline.uiapi.MakeSignData( signData, "fincert", mlCallBack);
    }
}

// 서명 결과 데이터를 화면에 출력해주고 전송 버튼을 노출시켜주는 함수
function signResultDrawler(message) {
    
    var htmlStream = "";
    
    if (typeof(message) === "undefiend") {
        alert('No message for signature. \nPlease make sure sign data');
        return;
    }
    
    for (var key in message) {
    	//console.log(key);
        /*
        if(typeof message === "object"){
            
            var inMessage = JSON.stringify(message);
            
            for(var inKey in inMessage){
                htmlStream += '<tr>';
                htmlStream += '<td></td>';
                htmlStream += ' <td>' + inKey + '</td>';
                htmlStream += ' <td>' + inMessage[inKey] + '</td>';
                htmlStream += '</tr>';
                    
            }
            
        }else{
        }
        
        */
        
        if(typeof message[key] === "object"){
            htmlStream += '<tr>';           
            htmlStream += ' <td colspan="2"><b>' + key + '</b></td>';
            htmlStream += '</tr>';
            for(var inKey in message[key]){         
                htmlStream += "<tr>";
                htmlStream += ' <td>&nbsp;&nbsp;&nbsp;&nbsp;' + inKey + '</td>';    
                htmlStream += ' <td>' + message[key][inKey] + '</td>';
                htmlStream += "</tr>";
                
            }
        }else{
            htmlStream += '<tr>';           
            htmlStream += ' <td><b>' + key + '</b></td>';
            htmlStream += ' <td>' + message[key] + '</td>';
            htmlStream += '</tr>';
        }
            
                
    }
    
    htmlStream += '<tr>';
    htmlStream += ' <td colspan="2" class="buttonRow" align="center">';
    htmlStream += '     <input type="button" class="button" value="전송" name="Submit" onClick="this.form.submit();">';
    htmlStream += ' </td>';
    htmlStream += '</tr>';
    
    $("#signatureResultArea").html(htmlStream);
    
    if (!isResultShown) {         
        isResultShown=true;         
        $("#signatureResultDiv").css("display", "");
    }
}

function mlCallBack(code, message) {
    
	//console.log("mlCallBack, code : " + code);
    
    if (code == 0) {
        
        //message
        //alert(message.selectStorage);
        //alert(message.encMsg);
        document.reqForm.sign.value = encodeURIComponent( message.encMsg );
        document.reqForm.submit();
        //결과값출력
        //signResultDrawler(message);
        
    } else {
        alert("결과값 수신에 실패하였습니다.");
        return;
    }
}

/*
 * "인증서 로그인" 버튼(btnLogin2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnLogin2Click(e){
	var btnLogin2 = e.control;
	doSignData(4);
}

/*
 * "인증서 로그인" 버튼(btnLogin3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnLogin3Click(e){
	var btnLogin3 = e.control;
	
    var idPwLogin = getCookie("currentTime");
    
    //console.log("idPwLogin", idPwLogin);
    
    var currentdate = new Date(); 
    var datetime = currentdate.today() + currentdate.timeNow();
    
    //console.log("datetime", datetime);
    
    if (idPwLogin == null || idPwLogin == "" || idPwLogin < datetime) {
        //alert("먼저 아이디/패스워드 로그인을 실행해주시기 바랍니다.");
        //return;
    }
    
	
	doSignData(1);
}

// For todays date;
Date.prototype.today = function () { 
    return this.getFullYear() +""+(((this.getMonth()+1) < 10)?"0":"") + (this.getMonth()+1) +""+ ((this.getDate() < 10)?"0":"") + this.getDate();
}

// For the time now
Date.prototype.timeNow = function () {
     return ((this.getHours() < 10)?"0":"") + this.getHours() +""+ ((this.getMinutes() < 10)?"0":"") + this.getMinutes() +""+ ((this.getSeconds() < 10)?"0":"") + this.getSeconds();
}

/*
 * "인증서 (재)등록" 버튼(btnLogin4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnLogin4Click(e){
	var btnLogin4 = e.control;
	doSignData(2);
}

/*
 * "인증서 삭제" 버튼(btnLogin5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnLogin5Click(e){
	var btnLogin5 = e.control;
	doSignData(3);
}

/*
 * 루트 컨테이너에서 screen-change 이벤트 발생 시 호출.
 * 스크린 크기 변경 시 호출되는 이벤트.
 */
/*
function onBodyScreenChange(e){
	
	var grp2 = app.lookup("grp2");
	
	if (e.screen.name != "default") {  // 모바일, 태블릿 사이즈
		//app.getContainer().getLayout().leftMargin = 20;
		//app.getContainer().getLayout().rightMargin = 20;
		grp2.getLayout().setColumnVisible(1, false);
		//grp2.getLayout().setColumns(["400px", "1px"]);
		//util.Control.setVisible(app, false, ["grp1"]);
		
	} else {  // 기본 사이즈
		//app.getContainer().getLayout().leftMargin = 240;
		//app.getContainer().getLayout().rightMargin = 240;
		grp2.getLayout().setColumnVisible(1, true);
		//grp2.getLayout().setColumns(["400px", "1fr"]);
		//util.Control.setVisible(app, true, ["grp1"]);
	}
    
    // editor 숨김처리 및 html 스니펫 출력
    //vcGrpCont.getLayout().setRowVisible(0, true);
    //vcGrpCont.getLayout().setRowVisible(1, false);
    
    //util.Control.setVisible(app, true, ["btnUpdate", "btnDelete", "btnList"]);
    //util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
}
*/

/*
 * "개인정보처리방침" 아웃풋(opt3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt3Click(e){
    var opt3 = e.control;
    
    var locArr = location.href.split("/");
    var contextPath = "";
    if (locArr[3] != null && locArr[3] != "" && locArr[3] == "ISRY_BackEnd") {
        contextPath = "/" + locArr[3];
        //console.log("contextPath", contextPath);
    }

    window.open(contextPath + '/html/privacy/privacy_policy_20220901.jsp', 'privacy', 'width=1000,height=1100,left=100,top=100');
}

/*
 * "인증서 관리" 아웃풋(optJoin2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptJoin2Click(e){
    var optJoin2 = e.control;
    
    var rrno = ""; // 주민등록번호
    var mblTelno = "";  // 휴대전화번호
    var emlAddr = "";  // 이메일 주소

    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/ManageCertificate", "인증서 관리", 700, 450, function(e) {
        
        var dialog = e.control;
        
        if (dialog.returnValue != null && dialog.returnValue.indexOf("|") > -1) {
            
            var tmpArr = dialog.returnValue.split("|");
            
        }

    }, {"RRNO" : rrno, "MBL_TELNO" : mblTelno, "EML_ADDR" : emlAddr});
    
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbxRmbrValueChange(e){
    var cbxRmbr = e.control;
    
}
