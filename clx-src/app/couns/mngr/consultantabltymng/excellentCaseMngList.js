/************************************************
 * @파일명 : excellentCaseMngList.js
 * @프로그램명 :  
 * @작성자 : lee.sangtek
 * @작성일자: 2022. 6. 28. 오후 3:29:18
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-28
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var paraCn;                 //  메뉴에서 넘겨주는 파라미터(CNSLTNT or MANAGE)
var userGroupAuthrtSeCd;    //  사용자 그룹권한구분코드
var userDeptNo;             //  사용자 부서코드
var userId;                 //  사용자 ID
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
	//조회 서브미션 호출
	util.Submit.send(app, "subExclncCaseMngList", function(pbSuccess){
		if(pbSuccess) {
		    
		    app.lookup("cmnsinglefileupload1").getFiles();
		    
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


/**
 * 데이터 삭제
 */
function doDelete(){
    
    var objGrd    = app.lookup("grdList");
    var vnRowData = objGrd.getSelectedRow().getRowData();
    var voDsMap = app.lookup("dmRowDelete");
    
//    var dsExclncCaseMngList = app.lookup("dsExclncCaseMngList");    
    voDsMap.setValue("EXCLNC_CASE_SN", vnRowData.EXCLNC_CASE_SN);
    voDsMap.setValue("CNSLTNT_ID", vnRowData.CNSLTNT_ID);
    voDsMap.setValue("RLVT_YR", vnRowData.RLVT_YR);
    
    // 우수사례로우삭제 서브미션 호출
    util.Submit.send(app, "subExclncCaseRowDelete", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
}

/**
 * 연도전체삭제 삭제
 */
function doDeleteAll(){
    
    var voDsMap = app.lookup("dmRowDelete");
    voDsMap.setValue("DEPT_CD", app.lookup("cmb3").value);
    voDsMap.setValue("RLVT_YR", app.lookup("cmb4").value);
    
    // 우수사례전체삭제 서브미션 호출
    util.Submit.send(app, "subExclncCaseAllDelete", function(pbSuccess){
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
    
    // 호출시 발생하는 파라미터 가져오기 - Jeong.Won.Je
    paraCn = app.getAppProperty("PARA_CN");
	
	// 사용자 정보 가져오기 - Jeong.Won.Je
	userId = util.Auth.getUserInfo(app, "USER_ID");
	userDeptNo = util.Auth.getUserInfo(app, "DEPT_CD");
	userGroupAuthrtSeCd = util.Auth.getUserInfo(app, "GROUP_AUTHRT_SE_CD");
	
	// dmSearch 맵에 default값 설정하기 - Jeong.Won.Je
	var dmSearch = app.lookup("dmSearch");
	var dsCyberDeptList = app.lookup("dsOgdpInstList");
	var vcDeptCombo = app.lookup("cmb3");
	
	dmSearch.setValue("GROUP_AUTHRT_SE_CD", userGroupAuthrtSeCd);
	
	console.log("메뉴 호출시 발생하는 파라미터 === " + paraCn);
	console.log("사용자 그룹 권한 구분 코드 === " + userGroupAuthrtSeCd);
	
	app.lookup("cmb4").value = moment().format('YYYY');    
    app.lookup("cmb4").addItem(new cpr.controls.Item(moment().add(-5, "year").format('YYYY'),moment().add(-5, "year").format('YYYY')));
    app.lookup("cmb4").addItem(new cpr.controls.Item(moment().add(-4, "year").format('YYYY'),moment().add(-4, "year").format('YYYY')));
    app.lookup("cmb4").addItem(new cpr.controls.Item(moment().add(-3, "year").format('YYYY'),moment().add(-3, "year").format('YYYY')));
    app.lookup("cmb4").addItem(new cpr.controls.Item(moment().add(-2, "year").format('YYYY'),moment().add(-2, "year").format('YYYY')));
    app.lookup("cmb4").addItem(new cpr.controls.Item(moment().add(-1, "year").format('YYYY'),moment().add(-1, "year").format('YYYY')));
    app.lookup("cmb4").addItem(new cpr.controls.Item(moment().format('YYYY'),moment().format('YYYY')));
    app.lookup("cmb4").addItem(new cpr.controls.Item(moment().add(1, "year").format('YYYY'),moment().add(1, "year").format('YYYY')));
    app.lookup("cmb4").addItem(new cpr.controls.Item(moment().add(2, "year").format('YYYY'),moment().add(2, "year").format('YYYY')));
    app.lookup("cmb4").addItem(new cpr.controls.Item(moment().add(3, "year").format('YYYY'),moment().add(3, "year").format('YYYY')));
    app.lookup("cmb4").addItem(new cpr.controls.Item(moment().add(4, "year").format('YYYY'),moment().add(4, "year").format('YYYY')));
    app.lookup("cmb4").addItem(new cpr.controls.Item(moment().add(5, "year").format('YYYY'),moment().add(5, "year").format('YYYY')));
    
    var vcGrp9 = app.lookup("grp9").getLayout();
    var vcGrd = app.lookup("grdList");
    
    if (paraCn == "CNSLTNT") {
        
        if (userGroupAuthrtSeCd == "340") {
            vcGrp9.setColumnVisible(0, false);
        } else {
            vcGrp9.setColumnVisible(0, true);
        }
        
        vcGrd.columnVisible(15, false);
        util.Control.setVisible(app, false, ["btn2", "btn3", "btn5"]);
        
    }
    
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOgdpInstList", function(pbSuccess){
		if(pbSuccess){
			
			var findDeptList = dsCyberDeptList.findAllRow("DEPT_CD == " + userDeptNo);
			
			if (findDeptList.length > 0) {
			    dmSearch.setValue("DEPT_CD", userDeptNo);
			} else {
			    vcDeptCombo.selectItem(0);
			}
			
			util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
		}
	});
	
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 * 조회버튼
 */
function onComBtnSearch2Search(e){
    var comBtnSearch2 = e.control;
    
    // 그리드 데이터 변경사항 체크
    if (util.Grid.isModified(app, "grdList", "CRM")) {
        return false;
    }
    
    // 조회조건 유효성 체크
    if(!util.validate(app, "grpSearch")) return false;
    
    doList()
    
}

/*
 * "상담자등록" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 상담자등록 버튼
 */
function onBtn3Click(e){
    var btn3 = e.control;
    
//    var objGrd    = app.lookup("grdList");
//    var arr = [];
//    var vnRowData = objGrd.getSelectedRow().getRowData();
//    arr.push(vnRowData);
//    var oRow = objGrd.getSelectedRowIndex();
    
    var initValue = {
        mode:"I"
       , RLVT_YR          : app.lookup("cmb4").value
       , DEPT_CD          : app.lookup("cmb3").value        
    }
    
    util.Dialog.open(app, "app/couns/mngr/consultantabltymng/excellentCaseCnsltntReg", "상담자 등록 ", 940, 760, function(/* cpr.events.CUIEvent */ e){
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않는다.
         */
        
        /** @type cpr.controls.Dialog */
        var dialog = e.control;
        var returnVal = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값인 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다.
         */
        console.log(returnVal["type"]);
        
        if (returnVal["type"] == "save") {
            
            doList("save");
            
        }
         
    }, initValue);
    
}

///*
// * 버튼(btn1)에서 click 이벤트 발생 시 호출.
// * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
// */
//function onBtn1Click(e){
//    var btn1 = e.control;
//    
//    var objGrd    = app.lookup("grdList");
//    var vnRowData = objGrd.getSelectedRow().getRowData();
////    console.log("vnRowData " + vnRowData);
////    var vcGrdCellInfo = objGrd.getSelectedCellIndices()[0];    
////    console.log("00000000000 " + vcGrdCellInfo.rowIndex);
////    console.log("11111111111 " + vcGrdCellInfo.cellIndex);    
////    var selectedCol = objGrd.getSelectedColumnIndices();
////    console.log("btn1 000::::: " + selectedCol);
//    
//    var initValue = {
//        mode:"I"
//       , RLVT_YR          : app.lookup("cmb4").value
//       , DEPT_CD          : app.lookup("cmb3").value       
//       , EXCLNC_CASE_SN   : vnRowData.EXCLNC_CASE_SN         
//       , CNSLTNT_ID       : vnRowData.CNSLTNT_ID
//       , RLVT_YR          : vnRowData.RLVT_YR
//       , ATFINO           : vnRowData.ATFINO
////       , EXCLNC_CASE_SN   : vcGrdCellInfo.rowIndex.EXCLNC_CASE_SN         
////       , CNSLTNT_ID       : vcGrdCellInfo.rowIndex.CNSLTNT_ID
////       , RLVT_YR          : vcGrdCellInfo.rowIndex.RLVT_YR
////       , ATFINO           : vcGrdCellInfo.rowIndex.ATFINO
//    }
//    
//    util.Dialog.open(app, "app/couns/mngr/consultantabltymng/excellentCaseFileReg", "우수사례 양식 등록 ", 940, 760, function(){
//        doList("save"); 
//    }, initValue);
//    
//}

/*
 * "삭제" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 삭제버튼
 */
function onBtn4Click(e){
    var btn4 = e.control;
    
    util.Msg.confirm(app, "CRM-M002", null, function(){
        // 삭제 하시겠습니까?
        doDelete(); 
    }, function(){        
    }, "삭제 확인");  
}

/** 
 * 게시글 상세 화면 데이터 전달 및 화면 구성정보 전달
 * @param {"CREATE" | "READ"}  psType 게시글 상제 조회 타입
 */
function callDtlCRUD(psType) {
    
    if (psType == "CREATE") {
        
    } else if (psType == "READ") {
        
    }
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdListCellClick(e){
    
    var grdList = e.control;
    
    var initValue;
    var dtlTitle;
    var RowData = e.row;
    var colValue = RowData.getValue(e.columnName);
    console.log("미제출 or 제출 상태 === " + colValue);
    console.log("셀 인덱스 === " + e.cellIndex);
    console.log("row Data === " + RowData.getValue("EXCLNC_CASE_SN"));
    console.log("row Data === " + RowData.getValue("RLVT_YR"));
    console.log("row Data === " + RowData.getValue("CNSLTNT_ID"));
    console.log("row Data === " + RowData.getValue("ATFINO"));
    
    // 번호, 연도, 상담원명, 삭제에 해당하는 셀인덱스는 제외
    if (e.cellIndex <= 2 || e.cellIndex == 15) {
        
    } else {
    
        // 업무지원 - 상담원역량관리 - 우수사례 제출
        if (paraCn == "CNSLTNT") {
            
            // 미제출 → 등록 페이지 호출
            if (colValue == 0) {
                
                console.log("CNSLTNT - CREATE");
                
                dtlTitle = "우수사례 양식 등록";
                initValue = {
                    mode : "CREATE",
                    EXCLNC_CASE_SN : RowData.getValue("EXCLNC_CASE_SN"),
                    CNSLTNT_ID : RowData.getValue("CNSLTNT_ID"),
                    RLVT_YR : RowData.getValue("RLVT_YR"),
                    ATFINO : RowData.getValue("ATFINO"),
                    MM : e.cellIndex  - 2
                }
                
            // 제출 → 상세 페이지 호출    
            } else if (colValue == 1) {
                
                console.log("CNSLTNT - READ");
                
                dtlTitle = "우수사례 양식 상세";
                initValue = {
                    mode : "READ",
                    EXCLNC_CASE_SN : RowData.getValue("EXCLNC_CASE_SN"),
                    CNSLTNT_ID : RowData.getValue("CNSLTNT_ID"),
                    RLVT_YR : RowData.getValue("RLVT_YR"),
                    ATFINO : RowData.getValue("ATFINO"),
                    MM : e.cellIndex  - 2
                }
                
            }
            
            util.Dialog.open(app, "app/couns/mngr/consultantabltymng/excellentCaseFileReg", dtlTitle, 500, 180, function(/* cpr.events.CUIEvent */ e){
                
                /** @type cpr.controls.Dialog */
                var dialog = e.control;
                var returnValue = dialog.returnValue;
                
                console.log(returnValue["type"]);
                
                if (returnValue["type"] != "close") {
                    
                    doList("save");
                    
                }
                
            }, initValue);
        
        // 관리자 - 상담원역량관리 - 우수사례관리
        } else if (paraCn == "MANAGE") {
            
            // 미제출 → alert창 호출
            if (colValue == 0) {
                
                util.Msg.alert(app, "관리자 페이지입니다.\n우수사례 등록은 업무지원 페이지에서 해주세요.", null, null, "알림");
                
            // 제출 → 상세 페이지 호출    
            } else if (colValue == 1) {
                
                console.log("MANAGE - READ");
                
                dtlTitle = "우수사례 양식 상세";
                initValue = {
                    mode : "MANAGE - READ",
                    EXCLNC_CASE_SN : RowData.getValue("EXCLNC_CASE_SN"),
                    CNSLTNT_ID : RowData.getValue("CNSLTNT_ID"),
                    RLVT_YR : RowData.getValue("RLVT_YR"),
                    ATFINO : RowData.getValue("ATFINO"),
                    MM : e.cellIndex  - 2
                }
                
                util.Dialog.open(app, "app/couns/mngr/consultantabltymng/excellentCaseFileReg", dtlTitle, 500, 180, function(){
                
                }, initValue);
                
            }
            
        }
    
    }
    
//    if(e.cellIndex == 3) { // 1월
//        
//        var objGrd    = app.lookup("grdList");
//        var vnRowData = objGrd.getSelectedRow().getRowData();
////        console.log("vnRowData " + vnRowData);
//    //    var vcGrdCellInfo = objGrd.getSelectedCellIndices()[0];    
//    //    console.log("00000000000 " + vcGrdCellInfo.rowIndex);
//    //    console.log("11111111111 " + vcGrdCellInfo.cellIndex);    
//    //    var selectedCol = objGrd.getSelectedColumnIndices();
//    //    console.log("btn1 000::::: " + selectedCol);
//        
//        var initValue = {
//            mode:"I"
//           , RLVT_YR          : app.lookup("cmb4").value
//           , DEPT_CD          : app.lookup("cmb3").value       
//           , EXCLNC_CASE_SN   : vnRowData.EXCLNC_CASE_SN         
//           , CNSLTNT_ID       : vnRowData.CNSLTNT_ID
//           , RLVT_YR          : vnRowData.RLVT_YR
//           , ATFINO           : vnRowData.ATFINO
//           , MM               : "1"
//        }
//        
//        util.Dialog.open(app, "app/couns/mngr/consultantabltymng/excellentCaseFileReg", "우수사례 양식 등록 ", 500, 180, function(){
//            doList("save"); 
//        }, initValue);
//        
//    }else if(e.cellIndex == 4){ // 2월
//    
//        var objGrd    = app.lookup("grdList");
//        var vnRowData = objGrd.getSelectedRow().getRowData();
//        
//        var initValue = {
//            mode:"I"
//           , RLVT_YR          : app.lookup("cmb4").value
//           , DEPT_CD          : app.lookup("cmb3").value       
//           , EXCLNC_CASE_SN   : vnRowData.EXCLNC_CASE_SN         
//           , CNSLTNT_ID       : vnRowData.CNSLTNT_ID
//           , RLVT_YR          : vnRowData.RLVT_YR
//           , ATFINO           : vnRowData.ATFINO
//           , MM               : "2"
//        }
//        
//        util.Dialog.open(app, "app/couns/mngr/consultantabltymng/excellentCaseFileReg", "우수사례 양식 등록 ", 500, 180, function(){
//            doList("save"); 
//        }, initValue);
//    }else if(e.cellIndex == 5){ // 3월
//    
//        var objGrd    = app.lookup("grdList");
//        var vnRowData = objGrd.getSelectedRow().getRowData();
//        
//        var initValue = {
//            mode:"I"
//           , RLVT_YR          : app.lookup("cmb4").value
//           , DEPT_CD          : app.lookup("cmb3").value       
//           , EXCLNC_CASE_SN   : vnRowData.EXCLNC_CASE_SN         
//           , CNSLTNT_ID       : vnRowData.CNSLTNT_ID
//           , RLVT_YR          : vnRowData.RLVT_YR
//           , ATFINO           : vnRowData.ATFINO
//           , MM               : "3"
//        }
//        
//        util.Dialog.open(app, "app/couns/mngr/consultantabltymng/excellentCaseFileReg", "우수사례 양식 등록 ", 500, 180, function(){
//            doList("save"); 
//        }, initValue);
//    }else if(e.cellIndex == 6){ // 4월
//    
//        var objGrd    = app.lookup("grdList");
//        var vnRowData = objGrd.getSelectedRow().getRowData();
//        
//        var initValue = {
//            mode:"I"
//           , RLVT_YR          : app.lookup("cmb4").value
//           , DEPT_CD          : app.lookup("cmb3").value       
//           , EXCLNC_CASE_SN   : vnRowData.EXCLNC_CASE_SN         
//           , CNSLTNT_ID       : vnRowData.CNSLTNT_ID
//           , RLVT_YR          : vnRowData.RLVT_YR
//           , ATFINO           : vnRowData.ATFINO
//           , MM               : "4"
//        }
//        
//        util.Dialog.open(app, "app/couns/mngr/consultantabltymng/excellentCaseFileReg", "우수사례 양식 등록 ", 500, 180, function(){
//            doList("save"); 
//        }, initValue);
//    }else if(e.cellIndex == 7){ // 5월
//    
//        var objGrd    = app.lookup("grdList");
//        var vnRowData = objGrd.getSelectedRow().getRowData();
//        
//        var initValue = {
//            mode:"I"
//           , RLVT_YR          : app.lookup("cmb4").value
//           , DEPT_CD          : app.lookup("cmb3").value       
//           , EXCLNC_CASE_SN   : vnRowData.EXCLNC_CASE_SN         
//           , CNSLTNT_ID       : vnRowData.CNSLTNT_ID
//           , RLVT_YR          : vnRowData.RLVT_YR
//           , ATFINO           : vnRowData.ATFINO
//           , MM               : "5"
//        }
//        
//        util.Dialog.open(app, "app/couns/mngr/consultantabltymng/excellentCaseFileReg", "우수사례 양식 등록 ", 500, 180, function(){
//            doList("save"); 
//        }, initValue);
//    }else if(e.cellIndex == 8){ // 6월
//    
//        var objGrd    = app.lookup("grdList");
//        var vnRowData = objGrd.getSelectedRow().getRowData();
//        
//        var initValue = {
//            mode:"I"
//           , RLVT_YR          : app.lookup("cmb4").value
//           , DEPT_CD          : app.lookup("cmb3").value       
//           , EXCLNC_CASE_SN   : vnRowData.EXCLNC_CASE_SN         
//           , CNSLTNT_ID       : vnRowData.CNSLTNT_ID
//           , RLVT_YR          : vnRowData.RLVT_YR
//           , ATFINO           : vnRowData.ATFINO
//           , MM               : "6"
//        }
//        
//        util.Dialog.open(app, "app/couns/mngr/consultantabltymng/excellentCaseFileReg", "우수사례 양식 등록 ", 500, 180, function(){
//            doList("save"); 
//        }, initValue);
//    }else if(e.cellIndex == 9){ // 7월
//    
//        var objGrd    = app.lookup("grdList");
//        var vnRowData = objGrd.getSelectedRow().getRowData();
//        
//        var initValue = {
//            mode:"I"
//           , RLVT_YR          : app.lookup("cmb4").value
//           , DEPT_CD          : app.lookup("cmb3").value       
//           , EXCLNC_CASE_SN   : vnRowData.EXCLNC_CASE_SN         
//           , CNSLTNT_ID       : vnRowData.CNSLTNT_ID
//           , RLVT_YR          : vnRowData.RLVT_YR
//           , ATFINO           : vnRowData.ATFINO
//           , MM               : "7"
//        }
//        
//        util.Dialog.open(app, "app/couns/mngr/consultantabltymng/excellentCaseFileReg", "우수사례 양식 등록 ", 500, 180, function(){
//            doList("save"); 
//        }, initValue);
//    }else if(e.cellIndex == 10){ // 8월
//    
//        var objGrd    = app.lookup("grdList");
//        var vnRowData = objGrd.getSelectedRow().getRowData();
//        
//        var initValue = {
//            mode:"I"
//           , RLVT_YR          : app.lookup("cmb4").value
//           , DEPT_CD          : app.lookup("cmb3").value       
//           , EXCLNC_CASE_SN   : vnRowData.EXCLNC_CASE_SN         
//           , CNSLTNT_ID       : vnRowData.CNSLTNT_ID
//           , RLVT_YR          : vnRowData.RLVT_YR
//           , ATFINO           : vnRowData.ATFINO
//           , MM               : "8"
//        }
//        
//        util.Dialog.open(app, "app/couns/mngr/consultantabltymng/excellentCaseFileReg", "우수사례 양식 등록 ", 500, 180, function(){
//            doList("save"); 
//        }, initValue);
//    }else if(e.cellIndex == 11){ // 9월
//    
//        var objGrd    = app.lookup("grdList");
//        var vnRowData = objGrd.getSelectedRow().getRowData();
//        
//        var initValue = {
//            mode:"I"
//           , RLVT_YR          : app.lookup("cmb4").value
//           , DEPT_CD          : app.lookup("cmb3").value       
//           , EXCLNC_CASE_SN   : vnRowData.EXCLNC_CASE_SN         
//           , CNSLTNT_ID       : vnRowData.CNSLTNT_ID
//           , RLVT_YR          : vnRowData.RLVT_YR
//           , ATFINO           : vnRowData.ATFINO
//           , MM               : "9"
//        }
//        
//        util.Dialog.open(app, "app/couns/mngr/consultantabltymng/excellentCaseFileReg", "우수사례 양식 등록 ", 500, 180, function(){
//            doList("save"); 
//        }, initValue);
//    }else if(e.cellIndex == 12){ // 10월
//    
//        var objGrd    = app.lookup("grdList");
//        var vnRowData = objGrd.getSelectedRow().getRowData();
//        
//        var initValue = {
//            mode:"I"
//           , RLVT_YR          : app.lookup("cmb4").value
//           , DEPT_CD          : app.lookup("cmb3").value       
//           , EXCLNC_CASE_SN   : vnRowData.EXCLNC_CASE_SN         
//           , CNSLTNT_ID       : vnRowData.CNSLTNT_ID
//           , RLVT_YR          : vnRowData.RLVT_YR
//           , ATFINO           : vnRowData.ATFINO
//           , MM               : "10"
//        }
//        
//        util.Dialog.open(app, "app/couns/mngr/consultantabltymng/excellentCaseFileReg", "우수사례 양식 등록 ", 500, 180, function(){
//            doList("save"); 
//        }, initValue);
//    }else if(e.cellIndex == 13){ // 11월
//    
//        var objGrd    = app.lookup("grdList");
//        var vnRowData = objGrd.getSelectedRow().getRowData();
//        
//        var initValue = {
//            mode:"I"
//           , RLVT_YR          : app.lookup("cmb4").value
//           , DEPT_CD          : app.lookup("cmb3").value       
//           , EXCLNC_CASE_SN   : vnRowData.EXCLNC_CASE_SN         
//           , CNSLTNT_ID       : vnRowData.CNSLTNT_ID
//           , RLVT_YR          : vnRowData.RLVT_YR
//           , ATFINO           : vnRowData.ATFINO
//           , MM               : "11"
//        }
//        
//        util.Dialog.open(app, "app/couns/mngr/consultantabltymng/excellentCaseFileReg", "우수사례 양식 등록 ", 500, 180, function(){
//            doList("save"); 
//        }, initValue);
//    }else if(e.cellIndex == 14){ // 12월
//    
//        var objGrd    = app.lookup("grdList");
//        var vnRowData = objGrd.getSelectedRow().getRowData();
//        
//        var initValue = {
//            mode:"I"
//           , RLVT_YR          : app.lookup("cmb4").value
//           , DEPT_CD          : app.lookup("cmb3").value       
//           , EXCLNC_CASE_SN   : vnRowData.EXCLNC_CASE_SN         
//           , CNSLTNT_ID       : vnRowData.CNSLTNT_ID
//           , RLVT_YR          : vnRowData.RLVT_YR
//           , ATFINO           : vnRowData.ATFINO
//           , MM               : "12"
//        }
//        
//        util.Dialog.open(app, "app/couns/mngr/consultantabltymng/excellentCaseFileReg", "우수사례 양식 등록 ", 500, 180, function(){
//            doList("save"); 
//        }, initValue);
//    }
    
}

/*
 * "연도전체삭제" 버튼(btn5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 연도전체삭제 버튼
 */
function onBtn5Click(e){
    var btn5 = e.control;
    
    util.Msg.confirm(app, "CRM-M002", null, function(){
        // 삭제 하시겠습니까?
        doDeleteAll(); 
    }, function(){
             
    }, "삭제 확인");  
    
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch2Clear(e){
    var comBtnSearch2 = e.control;
    
    var dmSearch = app.lookup("dmSearch");
    var dsCyberDeptList = app.lookup("dsOgdpInstList");
    var vcDeptCombo = app.lookup("cmb3");
    
    var findDeptList = dsCyberDeptList.findAllRow("DEPT_CD == " + userDeptNo);
    
    if (findDeptList.length > 0) {
        dmSearch.setValue("DEPT_CD", userDeptNo);
    } else {
        vcDeptCombo.selectItem(0);
    }
    
    dmSearch.setValue("RLVT_YR", moment().format("YYYY"));
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * "양식 다운로드" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e){
    var btn6 = e.control;
    
    var modeAtfino = app.lookup("dmModeInfo").getValue("ATFINO");
    
    if (modeAtfino != null) {
        
        var cmnsinglefileupload1 = app.lookup("cmnsinglefileupload1");
        
        cmnsinglefileupload1.doDownFile(cmnsinglefileupload1.getStrFileNm(), 
            cmnsinglefileupload1.getAtfino(), 
            cmnsinglefileupload1.getMngSn(), 
            cmnsinglefileupload1.getServerFileNm());
        
    } else {
        
        util.Msg.alert(app, "등록된 양식이 없습니다.\n양식관리에서 등록해주세요", null, null, "안내");
        
    }
    
}
