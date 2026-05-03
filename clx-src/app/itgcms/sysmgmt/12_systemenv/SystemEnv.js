/************************************************
 * @파일명 : SystemEnv.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 3. 17. 오후 4:24:21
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
 * 목록 데이터 조회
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
 * 데이터 저장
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

/**
 * 상세 팝업 호출
 */
function openDetailPopup(){
    
    util.Dialog.open(app, "appId", "appTitle" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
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
        if(!ValueUtil.isNull(returnValue)){
            
        }
               
    }, initValue);   
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
	//var grpCont5 = app.lookup("grpCont5");
	//grpCont5.getLayout().setRowVisible(1, false);
	
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess) {
		if (pbSuccess) {
			var dmValue = app.lookup("dmValue");
			//dmValue.setValue("part1Value", "1");
			//dmValue.setValue("part1Unit", "Y");
			//dmValue.setValue("part2Value", "1");
			//dmValue.setValue("part2Unit", "Y");
			
			//dmValue.setValue("SESIN_TMOUT_HR", "120");
			//dmValue.setValue("PSWD_FAIL_PRMT_CONT", "5");
			//dmValue.setValue("PSWD_CHG_CYCL_DAYCNT", "100");
			
			util.Control.redraw(app, ["ipb11", "ipb12", "ipb2", "ipb13", "ipb14", "ipb15", "cmb2", "cmb6"]);
		}
	});
	
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	// 그리드 데이터 변경사항 체크
	if (util.Grid.isModified(app, "grdId", "CRM")) {
		return false;
	}
	
	// 조회조건 유효성 체크
	if(!util.validate(app, "grpSearch")) return false;
	
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	util.DataMap.reset(app, "dmSearch");
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    var dmValue = app.lookup("dmValue");
    
    if (ValueUtil.isNull(dmValue.getValue("part1Value"))) {
        //util.Msg.alert(app, "종사자 및 기관의 장기간 미접속 기간 설정 값을 입력해주시기 바랍니다.");
        util.Msg.alert(app, "종사자의 장기간 미접속 기간 설정 값을 입력해주시기 바랍니다.");
        return;
    }
    if (ValueUtil.isNull(dmValue.getValue("part1Unit"))) {
        //util.Msg.alert(app, "종사자 및 기관의 장기간 미접속 기간 설정 단위를 선택해주시기 바랍니다.");
        util.Msg.alert(app, "종사자의 장기간 미접속 기간 설정 단위를 선택해주시기 바랍니다.");
        return;
    }
    //if (ValueUtil.isNull(dmValue.getValue("part2Value"))) {
        //util.Msg.alert(app, "청소년, 학부모의 장기간 미접속 기간 설정 값을 입력해주시기 바랍니다.");
        //return;
    //}
    //if (ValueUtil.isNull(dmValue.getValue("part2Unit"))) {
        //util.Msg.alert(app, "청소년, 학부모의 장기간 미접속 기간 설정 단위를 선택해주시기 바랍니다.");
        //return;
    //}
    if (ValueUtil.isNull(dmValue.getValue("SESIN_TMOUT_HR"))) {
        util.Msg.alert(app, "세션 타임아웃 설정 값을 입력해주시기 바랍니다.");
        return;
    }
    if (ValueUtil.isNull(dmValue.getValue("PSWD_FAIL_PRMT_CONT"))) {
        util.Msg.alert(app, "비밀번호 실패 허용 회수 값을 입력해주시기 바랍니다.");
        return;
    }
    if (ValueUtil.isNull(dmValue.getValue("PSWD_CHG_CYCL_DAYCNT"))) {
        util.Msg.alert(app, "비밀번호 변경 알림 주기 값을 입력해주시기 바랍니다.");
        return;
    }
    if (ValueUtil.isNull(dmValue.getValue("PRVC_CLCT_REAGRE_CYCL_DAYCNT"))) {
        util.Msg.alert(app, "개인정보 수집에 대한 재동의 주기 값을 입력해주시기 바랍니다.");
        return;
    }
    
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.alert(app, "저장되었습니다.");
        }
    });
}
