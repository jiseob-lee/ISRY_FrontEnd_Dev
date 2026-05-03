/************************************************
 * @파일명 : stmtOfRsMng.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 28. 오후 1:25:39
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - [2022. 6. 2, Kim.Myeong.Hee] 디자인 수정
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
function doList( psStatus ){

	util.Submit.send(app, "subList", function(pbSuccess) {
	    
		if( pbSuccess ) {
		    
			if( psStatus == "save"){
				
				util.Msg.notify(app, "INF-M005");//갱신된 데이터가 조회되었습니다.
				
			} else {
			    
				util.Msg.notify(app, "INF-M001");//조회되었습니다.
				
			}
			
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
    
    var dmSearch = app.lookup("dmSearch");
    var dsCyberDeptList = app.lookup("dsSearchCombo");
    var vcDeptCombo = app.lookup("cmbOgdpInstNO");
    var userDeptCd = util.Auth.getUserInfo(app, "DEPT_CD");
	
	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess){
            
            var findDeptList = dsCyberDeptList.findAllRow("DEPT_CD == " + userDeptCd);
            
            if (findDeptList.length > 0) {
                dmSearch.setValue("DEPT_CD", userDeptCd);
            } else {
                vcDeptCombo.selectItem(0);
            }
            
			util.Control.redraw(app, "grpSearch");
			
//			doList();
			util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
		}
		
	});
	
}

/*
 * 라디오 버튼에서 dblclick 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 더블 클릭할 때 발생하는 이벤트.
 */
function onCbgCnsltntDblclick(e){
    var cbgCnsltnt = e.control;
    
    cbgCnsltnt.clearSelection();
}
  
/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
    var value = app.lookup("ipbSrch").value;
    var chkValue = app.lookup("cbgCnsltnt").value;
    
    if (chkValue != null && chkValue != "") {
        if (value.trim().length == 0 && chkValue.length > 0) {
            util.Msg.alert(app, "검색어를 입력해주세요.", null, function(){
                app.lookup("ipbSrch").focus();
            });
            return false;
        }
    } else {
        if (value.length > 0) {
            util.Msg.alert(app, "검색 구분을 선택해주세요.", null, function(){
                app.lookup("cbgCnsltnt").focus();
            });
            return false;
        }
    }
    
    doList();
    
//    if ( chkValue.length > 0 ) {
//        
//        if ( value.trim().length == 0 ) {
//            
//            util.Msg.alert(app, "검색어를 입력해 주세요.", null, function(){
//                app.lookup("ipbSrch").focus();
//            });                           
//            return false;
//            
//        } else if ( value.length  > 30 ) {
//        
//            util.Msg.alert(app, "검색어가 제한된 길이를 초과 하였습니다.");//메세지 확인 필요 
//            return false;
//        
//        }
//        
//    }    
//        
//    if ( value.length > 0 ) { 
//             
//        if ( chkValue.length == 0 ) {
//            
//            util.Msg.alert(app, "검색 구분을 선택해주세요.", null, function(){
//                app.lookup("cbgCnsltnt").focus();
//            });                           
//            return false;
//                     
//        }    
//                 
//    }     
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
    
    var dmSearch = app.lookup("dmSearch");
    var dsCyberDeptList = app.lookup("dsSearchCombo");
    var vcDeptCombo = app.lookup("cmbOgdpInstNO");
    var userDeptCd = util.Auth.getUserInfo(app, "DEPT_CD");
    
    dmSearch.reset();
    
    var findDeptList = dsCyberDeptList.findAllRow("DEPT_CD == " + userDeptCd);
    
    if (findDeptList.length > 0) {
        dmSearch.setValue("DEPT_CD", userDeptCd);
    } else {
        vcDeptCombo.selectItem(0);
    }
    
    app.lookup("rdbCsSttsNm").selectItem(0);
    
	util.Control.redraw(app, "grpSearch");
}

/*
 * 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn1 = e.control;
    var voRowData = app.lookup("grdList").getSelectedRow().getRowData();
    var param = {
     	selectedRowData : voRowData
    }
    
    util.Dialog.open(app, "app/couns/mngr/atrzmng/stmtOfRsMng_dtl", "사유서 작성", 940, 620, function(){
        doList();
    },param);
    
}
