/************************************************
 * @파일명 : ProposePasswordChange.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 3. 29. 오후 5:56:29
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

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
    
    var dmParam = app.lookup("dmParam");
    var userId = util.Auth.getUserInfo(app, "USER_ID");
    dmParam.setValue("userId", userId);
}

/*
 * "나중에 변경하기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    util.Submit.send(app, "subPostpone", function(pbSuccess) {
    	if (pbSuccess) {
    		util.Msg.alert(app, "나중에 변경하기 처리되었습니다.", null, function(){
				 app.close();
			 });
    	}
    });
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    var ipb1 = app.lookup("ipb1");
    var ipb2 = app.lookup("ipb2");
    var ipb3 = app.lookup("ipb3");
    
    if (ipb1.value == null || ipb1.value == "") {
        util.Msg.alert(app, "기존 비밀번호를 입력해주시기 바랍니다.");
        return;
    }
    if (ipb2.value == null || ipb2.value == "") {
        util.Msg.alert(app, "신규 비밀번호를 입력해주시기 바랍니다.");
        return;
    }
    if (ipb3.value == null || ipb3.value == "") {
        util.Msg.alert(app, "신규 확인 비밀번호를 입력해주시기 바랍니다.");
        return;
    }
    if (ipb1.value == ipb2.value || ipb1.value == ipb3.value) {
        util.Msg.alert(app, "기존 비밀번호와 신규 비밀번호가 똑같습니다.");
        return;
    }
    if (ipb2.value != ipb3.value) {
        util.Msg.alert(app, "신규 비밀번호와 신규 확인 비밀번호가 다릅니다.");
        return;
    }
    
    //var regExpPassword = /^(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[\W_]).{8,30}$/;
    
    //if (!regExpPassword.test(ipb2.value)) {
        //util.Msg.alert(app, "비밀번호는 영문자, 숫자, 특수문자를 모두 사용하여, 8자 이상, 30자 이하로 설정하십시오.");
        //return;
    //}
    
    var dmParam = app.lookup("dmParam");
    
    dmParam.setValue("currentPassword", btoa(ipb1.value));
    dmParam.setValue("newPassword1", btoa(ipb2.value));
    dmParam.setValue("newPassword2", btoa(ipb3.value));
    
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            
            var dmResult = app.lookup("dmResult");
            
            if (dmResult != null && dmResult.getValue("msg") != null && dmResult.getValue("msg") != "") {
                util.Msg.alert(app, dmResult.getValue("msg"));
            } else {
                
                //if (enfsnNoFromList == "") {
                    util.Msg.alert(app, "비밀번호가 변경되었습니다.");
                    //alert("비밀번호가 변경되었습니다.\n다시 로그인해주시기 바랍니다.");
                    //util.Submit.send(app, "subUserLogout", function(pbSuccess) {
                        //if (pbSuccess) {
                             //top.location.reload();
                        //}
                    //});
                    
                //} else {
                    
                //}
            }
        }
    });
}
