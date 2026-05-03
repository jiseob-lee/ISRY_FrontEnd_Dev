/************************************************
 * @파일명 : ManageCertificate.js
 * @프로그램명 :  
 * @작성자 : Lee.Ji.Seob
 * @작성일자: 2022. 11. 3. 오후 2:04:47
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var contextPath = "";

var isResultShown = false;


//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    //var voInitValue = app.getHostProperty("initValue");
    
    //if(voInitValue){
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */        
        //util.Control.redraw(app, paCtlId);
    //}
    
    var tab1 = app.lookup("tab1");
    var firstTab = tab1.getTabItemByID("1");
    tab1.setSelectedTabItem(firstTab);
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    app.close();
}



function doSignData1(num) {
    
    var signData = $("#signData").val();
    
    if (signData.length < 1) {
        util.Msg.alert(app, '폼 데이터를 입력하세요.');
        $("#signData").focus();
        return;
    }
    
    var ipbUserNm = app.lookup("ipb3");
    
    
    if (num == 1) {  // 인증서 인증(로그인)
        
        document.reqForm.signType.value = "2";
        
    } else if (num == 2) {  // 인증서 (재)등록
        
        document.reqForm.signType.value = "1";
        document.reqForm.loginId.value = ipbUserNm.value;
        
        if (document.reqForm.loginId.value == null || document.reqForm.loginId.value == "") {
            util.Msg.alert(app, "인증서 (재)등록을 위하여 아이디를 입력해주시기 바랍니다.");
            return;
        }
        
    } else if (num == 3) {  // 인증서 삭제
        
        document.reqForm.signType.value = "3";
        document.reqForm.loginId.value = ipbUserNm.value;
        
        if (document.reqForm.loginId.value == null || document.reqForm.loginId.value == "") {
            util.Msg.alert(app, "인증서 삭제를 위하여 아이디를 입력해주시기 바랍니다.");
            return;
        }
                
    } else if (num == 4) {  // 금융 인증서 인증(로그인)
        
        document.reqForm.signType.value = "5";
        
    } else if (num == 5) {  // 금융 인증서 (재)등록
        
        document.reqForm.signType.value = "4";
        document.reqForm.loginId.value = ipbUserNm.value;
        
        if (document.reqForm.loginId.value == null || document.reqForm.loginId.value == "") {
            util.Msg.alert(app, "인증서 (재)등록을 위하여 아이디를 입력해주시기 바랍니다.");
            return;
        }
        
    } else if (num == 6) {  // 금융 인증서 삭제
        
        document.reqForm.signType.value = "6";
        document.reqForm.loginId.value = ipbUserNm.value;
        
        if (document.reqForm.loginId.value == null || document.reqForm.loginId.value == "") {
            util.Msg.alert(app, "인증서 삭제를 위하여 아이디를 입력해주시기 바랍니다.");
            return;
        }
        
    }


    //alert("loginId : " + document.reqForm.loginId.value);
    //console.log("num", num);
    
    document.reqForm.signOrigin.value = document.reqForm.signData.value;
    magicline.uiapi.MakeSignData( signData, null, mlCallBack);
}

/*
 * "금융인증서 등록" 버튼(btnLogin2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnLogin2Click(e){
    var btnLogin2 = e.control;
    doSignData2(5);
}

/*
 * "금융인증서 삭제" 버튼(btnLogin4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnLogin4Click(e){
    var btnLogin4 = e.control;
    doSignData2(6);
}


// 금융 인증서
function doSignData2(num) {
    
    var signData = $("#signData").val();
    
    if (signData.length < 1) {
        util.Msg.alert(app, '폼 데이터를 입력하세요.');
        $("#signData").focus();
        return;
    }
    
    var ipbUserNm = app.lookup("ipb1");
    
    
    if (num == 1) {  // 인증서 인증(로그인)
        
        document.reqForm.signType.value = "2";
        
    } else if (num == 2) {  // 인증서 (재)등록
        
        document.reqForm.signType.value = "1";
        document.reqForm.loginId.value = ipbUserNm.value;
        
        if (document.reqForm.loginId.value == null || document.reqForm.loginId.value == "") {
            util.Msg.alert(app, "인증서 (재)등록을 위하여 아이디를 입력해주시기 바랍니다.");
            return;
        }
        
    } else if (num == 3) {  // 인증서 삭제
        
        document.reqForm.signType.value = "3";
        document.reqForm.loginId.value = ipbUserNm.value;
        
        if (document.reqForm.loginId.value == null || document.reqForm.loginId.value == "") {
            util.Msg.alert(app, "인증서 삭제를 위하여 아이디를 입력해주시기 바랍니다.");
            return;
        }
                
    } else if (num == 4) {  // 금융 인증서 인증(로그인)
        
        document.reqForm.signType.value = "5";
        
    } else if (num == 5) {  // 금융 인증서 (재)등록
        
        document.reqForm.signType.value = "4";
        document.reqForm.loginId.value = ipbUserNm.value;
        
        if (document.reqForm.loginId.value == null || document.reqForm.loginId.value == "") {
            util.Msg.alert(app, "인증서 (재)등록을 위하여 아이디를 입력해주시기 바랍니다.");
            return;
        }
        
    } else if (num == 6) {  // 금융 인증서 삭제
        
        document.reqForm.signType.value = "6";
        document.reqForm.loginId.value = ipbUserNm.value;
        
        if (document.reqForm.loginId.value == null || document.reqForm.loginId.value == "") {
            util.Msg.alert(app, "인증서 삭제를 위하여 아이디를 입력해주시기 바랍니다.");
            return;
        }
        
    }


    //alert("loginId : " + document.reqForm.loginId.value);
    //console.log("num", num);
    
    document.reqForm.signOrigin.value = document.reqForm.signData.value;
    magicline.uiapi.MakeSignData( signData, "fincert", mlCallBack);
}

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){
    
    /*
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
  */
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
        util.Msg.alert(app, "결과값 수신에 실패하였습니다.");
        return;
    }
}


function start(){
    // 앱 시작 코드
} 



// 서명 결과 데이터를 화면에 출력해주고 전송 버튼을 노출시켜주는 함수
function signResultDrawler(message) {
    
    var htmlStream = "";
    
    if (typeof(message) === "undefiend") {
        util.Msg.alert(app, 'No message for signature. \nPlease make sure sign data');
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



// For todays date;
Date.prototype.today = function () { 
    return this.getFullYear() +""+(((this.getMonth()+1) < 10)?"0":"") + (this.getMonth()+1) +""+ ((this.getDate() < 10)?"0":"") + this.getDate();
}

// For the time now
Date.prototype.timeNow = function () {
     return ((this.getHours() < 10)?"0":"") + this.getHours() +""+ ((this.getMinutes() < 10)?"0":"") + this.getMinutes() +""+ ((this.getSeconds() < 10)?"0":"") + this.getSeconds();
}

/*
 * "공동인증서(구 공인인증서) 등록" 버튼(btnLogin3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnLogin3Click(e){
    var btnLogin3 = e.control;
    doSignData1(2);
}

/*
 * "공동인증서(구 공인인증서) 삭제" 버튼(btnLogin5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnLogin5Click(e){
    var btnLogin5 = e.control;
    doSignData1(3);
}
