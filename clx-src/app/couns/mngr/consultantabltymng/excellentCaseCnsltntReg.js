/************************************************
 * @파일명 : excellentCaseCnsltntReg.clx.js
 * @프로그램명 :  
 * @작성자 : Cha.Yoon.Hee
 * @작성일자: 2022. 6. 28. 오후 4:46:52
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
	
//	var objGrd    = app.lookup("grd1");
//    var arr = [];
//    var vnRowData = objGrd.getSelectedRow().getRowData();
//    arr.push(vnRowData);
//    var oRow = objGrd.getSelectedRowIndex();    
//    var voDsMapList = app.lookup("dsExclncCaseConsttList");
//    
////    for(var i=0; i<oRow; i++){
////        console.log("dsExclncCaseConsttList ::::::::::: " + app.lookup("dsExclncCaseConsttList").getValue(oRow, "CHK")); 
////        
////        voDsMapList.setValue(i, "CONSTT_ID", app.lookup("dsExclncCaseConsttList").getValue(oRow, "CONSTT_ID"));         
////        voDsMapList.setValue(i, "CONSTT_NM", app.lookup("dsExclncCaseConsttList").getValue(oRow, "CONSTT_NM"));
////        voDsMapList.setValue(i, "DEPT_CD", app.lookup("dsExclncCaseConsttList").getValue(oRow, "DEPT_CD"));
////        voDsMapList.setValue(i, "RLVT_YR", app.lookup("dmSearch").getValue("RLVT_YR"));
////    }
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grd1", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grd1")) return false;
    
    console.log("doSave ::::: " + app.lookup("dsExclncCaseConsttList").getRowCount());    
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSaveExclncCaseConstt", function(pbSuccess){
        if(pbSuccess){
            util.Msg.notify(app, "INF-M000", "등록 되었습니다.");
            app.close({type : "save"});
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
	
	var voInitValue = app.getHostProperty("initValue");
    
    console.log("voInitValue 000 ::::: " + voInitValue["RLVT_YR"]);
    console.log("voInitValue 111 ::::: " + voInitValue["DEPT_CD"]);
	
	if(voInitValue){
        var dmSearch = app.lookup("dmSearch");    
        dmSearch.setValue("RLVT_YR", voInitValue["RLVT_YR"]);
        dmSearch.setValue("DEPT_CD", voInitValue["DEPT_CD"]);
           
        // 조회 서브미션 호출
        util.Submit.send(app, "subExclncCaseConsttList", function(pbSuccess){
            if(pbSuccess){
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");                
                util.Control.redraw(app, "grp3");
            }
        });

    }
	
}

/*
 * 그리드에서 row-check 이벤트 발생 시 호출.
 * Grid의 행 선택 컬럼(columnType=checkbox)이 체크 되었을 때 발생하는 이벤트.
 */
//function onGrd1RowCheck(e){
//    var grd1 = e.control;
//    
//    var vnRowIdx = e.rowIndex;
//    var oDsList = app.lookup("dsExclncCaseConsttList");
//    
//    grd1.setCheckRowIndex(vnRowIdx, true);
//    
////    oDsList.setValue(vnRowIdx, "CHK", true);
//    console.log(oDsList.getValue(vnRowIdx, "CHK"));
//    
//}

/*
 * 그리드에서 row-uncheck 이벤트 발생 시 호출.
 * Grid의 행 선택 컬럼(columnType=checkbox)이 체크 해제되었을 때 발생하는 이벤트.
 */
//function onGrd1RowUncheck(e){
//    var grd1 = e.control;
//    
//    var vnRowIdx = e.rowIndex;
//    var oDsList = app.lookup("dsExclncCaseConsttList");
//        
//    grd1.setCheckRowIndex(vnRowIdx, '');        
////    oDsList.setValue(vnRowIdx, "CHK", '');
//    console.log(oDsList.getValue(vnRowIdx, "CHK"));  
//    
//}

/*
 * "전체선택" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    
    var findList = app.lookup("dsExclncCaseConsttList").findAllRow("CHK == ''");
    console.log(findList);
    
        
    findList.forEach(function(each){
        each.setValue("CHK", true);
    });
        
}

/*
 * "전체해제" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e){
    var btn4 = e.control;
    
    var findList = app.lookup("dsExclncCaseConsttList").findAllRow("CHK == 'true'");
    console.log(findList);
    
        
    findList.forEach(function(each){
        each.setValue("CHK", '');
    });
    
}

/*
 * "저장" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 저장버튼
 */
function onBtn3Click(e){
    var btn3 = e.control;
    
    util.Msg.confirm(app, "CRM-M001", null, function(){
        // 저장 하시겠습니까?
        doSave();
    }, function(){
        
    }, "저장확인");  
    
}

/*
 * "닫기" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 목록버튼
 */
function onBtn7Click(e){
    var btn7 = e.control;
    
    app.close({type : "close"});    
    
}
