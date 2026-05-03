/************************************************
 * @파일명 : ChangePassword.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 3. 6. 오전 6:06:07
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var enfsnNoFromList = "";
var msCrudType = ""; // step에 따른 탭 상태
var checkedPassword = false;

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
function onBodyLoad(/* cpr.events.CEvent */ e) {

    var voInitValue = app.getHostProperty("initValue");

    if (voInitValue) {
        
        var dmParam = app.lookup("dmParam");
        dmParam.setValue("userId", voInitValue["USER_ID"]);
        dmParam.setValue("mobileNum", voInitValue["MOBILE_NUM"]);
        enfsnNoFromList = voInitValue["ENFSN_NO_FROM_LIST"];
        
        msCrudType = voInitValue["CRUD_TYPE"];
//        console.log(msCrudType);
    }
    app.lookup("ipb2").focus();
}

/*
 * "비밀번호 변경하기" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    var ipb2 = app.lookup("ipb2");
    var ipb3 = app.lookup("ipb3");
    
    if (ipb2.value == null || ipb2.value == "") {
        util.Msg.alert(app, "비밀번호를 입력해주시기 바랍니다.");
        return;
    }
    if (ipb3.value == null || ipb3.value == "") {
        util.Msg.alert(app, "확인 비밀번호를 입력해주시기 바랍니다.");
        return;
    }
    if (ipb2.value != ipb3.value) {
        util.Msg.alert(app, "비밀번호와 확인 비밀번호가 다릅니다.");
        return;
    }
    
    var regExpPassword = /^(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[\W_]).{8,30}$/;
    
    if (!regExpPassword.test(ipb2.value)) {
        util.Msg.alert(app, "비밀번호는 영문자, 숫자, 특수문자를 모두 사용하여, 8자 이상, 30자 이하로 설정하십시오.");
        return;
    }

    var dmParam = app.lookup("dmParam");
    
    dmParam.setValue("newPassword1", btoa(ipb2.value));
    dmParam.setValue("newPassword2", btoa(ipb3.value));
    

    if(msCrudType == "CREATE"){
        
        setCookie("userCreated", "1");
                        
        util.Msg.alert(app, "비밀번호가 설정되었습니다.", null, function(){
             app.getHost().returnValue = btoa(ipb2.value);
            checkedPassword = true;
            app.close();
         });
        
    }else if(msCrudType == "UPDATE"){
        
        util.Submit.send(app, "subSave", function(pbSuccess) {
        	if (pbSuccess) {
        	    
        	    var dmResult = app.lookup("dmResult");
        	    
        		if (dmResult != null && dmResult.getValue("msg") != null && dmResult.getValue("msg") != "") {
        		    util.Msg.alert(app, dmResult.getValue("msg"));
        		
        		} else {
                    setCookie("userCreated", "1");
                        			
    	    		util.Msg.alert(app, "비밀번호가 설정되었습니다.", null, function(){
    					 app.getHost().returnValue = btoa(ipb2.value);
    					checkedPassword = true;
    					app.close();
    				 });
        		}
        	}
        });
    }
}

function setCookie(psName, psValue, pnExpireDate) {
    var voToday = new Date();
    voToday.setDate(voToday.getDate() + parseInt(pnExpireDate));
    document.cookie = psName + "=" + escape(psValue) + ";path=/;expires=" + voToday.toGMTString() + ";";
}

/*
 * 루트 컨테이너에서 before-unload 이벤트 발생 시 호출.
 * 앱이 언로드되기 전에 발생하는 이벤트 입니다. 취소할 수 있습니다.
 */
function onBodyBeforeUnload(e){
	
    if (app.getHost().returnValue == null) {
        
        //util.Msg.alert(app, "'닫기' 버튼을 사용하여 창을 닫아주시기 바랍니다.");
        
        app.getHost().returnValue = app.lookup("ipb2").value;
        app.close();
        
        e.preventDefault();
        
    }
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
	var btnClose = e.control;
	
	if (checkedPassword) {
        app.getHost().returnValue = app.lookup("ipb2").value;
    } else {
        app.getHost().returnValue = "";
    }
    app.close();
}
