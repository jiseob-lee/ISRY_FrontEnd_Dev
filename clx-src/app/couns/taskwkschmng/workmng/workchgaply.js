/************************************************
 * @파일명 : workchgaply.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 3. 오후 2:59:56
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 수정 : 2022. 6. 14. Cha.Yoon.Hee
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var userId;
var userNm;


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
//	if (!util.Grid.isModified(app, "grdList", "MSG")) return false;
//    if (!util.validate(app, "ipbChgCsCn"))  return false;

	
	// 그리드 내 컬럼 유효성 체크
//	if (!util.validate(app, "grdList")) return false;
	
        //console.log("doSave");
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            
            util.Control.reset(app, "dtiWorkYmd");
            util.Control.reset(app, "cmbWorkYmd");
            util.Control.reset(app, "dtiWorkYmd2");
            util.Control.reset(app, "cmbWorkYmd2");
            util.Control.reset(app, "txa1");
            util.DataMap.reset(app, "dmSave");
            
            util.Control.redraw(app, "grpData");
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

    // 로그인한 사용자 정보  
    userId = util.Auth.getUserInfo(app, "USER_ID"); 
    userNm = util.Auth.getUserInfo(app, "USER_NM");
//    userDept = util.Auth.getUserInfo(app, "DEPT_CD");

    // 요청자,current_date
    app.lookup("optChgRequesNm2").value = userNm 
    app.lookup("optDmndYmd2").value = moment().format("YYYY년 MM월 DD일");

    // 화면 구성시 필요한 데이터 조회
    util.DataMap.setValue(app, "dmSearchList", "CHG_DMND_ID",   userId);
//    util.DataMap.setValue(app, "dmSearchList", "DEPT_CD",   userDept);
    
    doList();
    
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	// 그리드 데이터 변경사항 체크
	if (util.Grid.isModified(app, "grdList", "CRM")) {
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
		
	util.DataMap.reset(app, "dmWorkSearchFrom");
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti1ValueChange(e){
    var dti1 = e.control;
    
    if (dti1.value != null && dti1.value != ""){
        // 근무변경 from list
        util.Submit.send(app, "subWorkSearchListFrom", function(pbSuccess){
    
            if(pbSuccess) {
                var workListFromCount = app.lookup("dsWorkListFrom").getRowCount();
                
                if (workListFromCount == 0) {
                  util.Msg.alert(app, "선택한 날짜에 상담원의 근무시간이 존재하지 않습니다.\n날짜를 다시 선택해주세요.", null, function() {
                      dti1.focus();
                  }, "안내");  
                }
                
            }
            
        });
    }
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti2ValueChange(e){
    var dti2 = e.control;
    
    if (dti2.value != null && dti2.value != "") {
        // 근무변경  to list
        util.Submit.send(app, "subWorkSearchListTo", function(pbSuccess){
    
            if(pbSuccess) {
                var workListToCount = app.lookup("dsWorkListTo").getRowCount();
                
                if (workListToCount == 0) {
                  util.Msg.alert(app, "선택한 날짜에 배정된 근무시간이 존재하지 않습니다.\n날짜를 다시 선택해주세요.", null, function() {
                      dti2.focus();
                  }, "안내");  
                }
                
            }
            
        });
    }
}

/*
 * "등록" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    // 유효성 검사
    var vcEftvnsCol = [
        "dtiWorkYmd"
        , "cmbWorkYmd"
        , "dtiWorkYmd2"
        , "cmbWorkYmd2"        
    ];
    
    for(var i in vcEftvnsCol) {
        var vcEftvnsVal = util.Control.getValue(app, vcEftvnsCol[i]);
        var vcDaterPicker = app.lookup(vcEftvnsCol[i]);
        
        if(vcEftvnsVal == undefined || vcEftvnsVal == null || vcEftvnsVal == "") {
            var noInputId = app.lookup(vcEftvnsCol[i]);
            util.Msg.alert(app, "[" + noInputId["fieldLabel"] + "] 을 입력하지 않았습니다.", null, function(){
            }, "항목 미입력");
            return;
        } 
        
    }
    
    var dmSave = app.lookup("dmSave");
    
    var selectFromRowNum = app.lookup("cmbWorkYmd").value;
    var findWorkFromList = app.lookup("dsWorkListFrom").findFirstRow("RN == " + selectFromRowNum);
    var selectToRowNum = app.lookup("cmbWorkYmd2").value;
    var findWorkToList = app.lookup("dsWorkListTo").findFirstRow("RN == " + selectToRowNum);
    var workAplyContent = app.lookup("txa1").value;
    
    console.log("findWorkFromList ::: " +findWorkFromList.getValue("WORKER_FROM"));
    console.log("findWorkToList ::: " +findWorkToList.getValue("WORKER_TO"));
    
      
    util.Msg.confirm(app, "CRM-M001", null, function() {        
        
        // 변경 요청자 정보
        dmSave.setValue("CHG_DMND_SN", findWorkFromList.getValue("TASKWK_SCHDL_SN_FROM"));
        dmSave.setValue("CHG_DMND_ID", findWorkFromList.getValue("ID_FROM"));
        dmSave.setValue("CHG_DMND_YMD", findWorkFromList.getValue("WORK_YMD_FROM"));
        dmSave.setValue("CHG_DMND_BGNG_HR", findWorkFromList.getValue("BGNG_HR_FROM"));
        dmSave.setValue("CHG_DMND_END_HR", findWorkFromList.getValue("END_HR_FROM"));
        dmSave.setValue("CHG_DMND_TIME", findWorkFromList.getValue("TIME_FROM"));
        
        // 변경 대상자 정보
        dmSave.setValue("CHG_TRGT_SN", findWorkToList.getValue("TASKWK_SCHDL_SN_TO"));
        dmSave.setValue("CHG_TRGT_ID", findWorkToList.getValue("ID_TO"));
        dmSave.setValue("CHG_TRGT_YMD", findWorkToList.getValue("WORK_YMD_TO"));
        dmSave.setValue("CHG_TRGT_BGNG_HR", findWorkToList.getValue("BGNG_HR_TO"));
        dmSave.setValue("CHG_TRGT_END_HR", findWorkToList.getValue("END_HR_TO"));
        dmSave.setValue("CHG_TRGT_TIME", findWorkToList.getValue("TIME_TO"));
        
        dmSave.setValue("CHG_CS_CN", workAplyContent);
        
//        util.DataMap.setValue(app, "dmSave", "CHG_DMND_ID",   userId);
//        util.DataMap.setValue(app, "dmSave", "CHG_DMND_YMD", app.lookup("dmWorkSearchFrom").getValue("SEARCH_YMD_FROM"));
//        var rn1 = app.lookup("cmbWorkYmd").value;
//        var rec1 = app.lookup("dsWorkListFrom").findFirstRow("RN == '" + rn1 +"'"); 
//        util.DataMap.setValue(app, "dmSave", "CHG_DMND_SN", rec1.getValue("TASKWK_SCHDL_SN_FROM"));
//        util.DataMap.setValue(app, "dmSave", "CHG_DMND_TIME", rec1.getValue("TIME_FROM"));
//        
//        util.DataMap.setValue(app, "dmSave", "CHG_TRGT_YMD", app.lookup("dmWorkSearchTo").getValue("SEARCH_YMD_TO"));
//        var rn2 = app.lookup("cmbWorkYmd2").value;
//        var rec2 = app.lookup("dsWorkListTo").findFirstRow("RN == '" + rn2 +"'"); 
//        util.DataMap.setValue(app, "dmSave", "CHG_TRGT_ID", rec2.getValue("ID_TO"));
//        util.DataMap.setValue(app, "dmSave", "CHG_TRGT_SN", rec2.getValue("TASKWK_SCHDL_SN_TO"));
//        util.DataMap.setValue(app, "dmSave", "CHG_TRGT_TIME", rec2.getValue("TIME_TO"));
//        
//        var chgCsCn = app.lookup("txa1").value;
//        util.DataMap.setValue(app, "dmSave", "CHG_CS_CN", chgCsCn);
            
        doSave();  
    });  
 
}

/*
 * "Button" 버튼(btndel)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtndelClick(e){
    var btndel = e.control;
 
//    util.Msg.confirm(app, "CRM-M002", null, function() {
//      
//    
//        var  indexSn   =   app.lookup("grdList").getSelectedRow().getValue("INDEXSN")
//     
//        util.DataMap.setValue(app, "dmDelete", "INDEXSN",   indexSn);
//    
//        // 근무변경요청 취소 
//        util.Submit.send(app, "subDelete", function(pbSuccess){
//    
//        });
//
//        doList();    
// 
//    });

}

/*
 * 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    
//    util.Dialog.open(app, "app/couns/taskwkschmng/workmng/workChgAplyDetail", "근무변경 확인", 940, 620, function(){
//        
//    });
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick2(e){
    var grdList = e.control;
    
    var voRowData = app.lookup("grdList").getSelectedRow().getRowData();
    var param = {
        selectedRowData : voRowData
    }
    util.Dialog.open(app, "app/couns/taskwkschmng/workmng/workChgAplyDetail", "근무변경 확인", 940, 620, function(/* cpr.events.CUIEvent */ e){

        /** @type cpr.controls.Dialog */
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        var eventType = returnValue.type;
        
        if (eventType != "close") {
            
            doList();    
            
        }
        
        
    },param);
    
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    
    doList();
}
