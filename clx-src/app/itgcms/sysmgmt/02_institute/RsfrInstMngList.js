/************************************************
 * @파일명 : RsfrInstMng.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2023. 1. 3. 오후 4:53:57
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD"); // 단위업무
var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무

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

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){
    
    // 버튼권한 처리
//    util.Auth.setBtnUseAuth(app, null, null, null, ["btnInsert"]);   
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
//	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess){
//            var cmb1 = app.lookup("cmb1");
//            cmb1.value = "";
            var cmb2 = app.lookup("cmb2");
            cmb2.value = "";
            
            /* 접속한종사자의 단위업무로 default*/
            /* 선택된 업무구분 값으로 default */
            util.DataMap.setValue(app, "dmSearch", "UNT_TASKWK_SE_CD", untTaskwk);
		}
		
		util.Control.redraw(app, "grpSearch");
	});
}

/*
 * 루트 컨테이너에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onBodyKeyup(e){
    var group = e.control;
    
    if(e.keyCode == cpr.events.KeyCode.ENTER) {
        onBtnSearchSearch();
    }
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	// 그리드 데이터 변경사항 체크
//	if (util.Grid.isModified(app, "grdId", "CRM")) {
//		return false;
//	}
	   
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
    
    util.DataMap.setValue(app, "dmSearch", "INST_TYPE_SE_CD", "")
    util.DataMap.setValue(app, "dmSearch", "UNT_TASKWK_SE_CD", "")
    util.DataMap.setValue(app, "dmSearch", "INST_NM", "")
    util.DataMap.setValue(app, "dmSearch", "INST_NO", "")
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearchSearch(e){
    var comBtnSearch = e.control;
    
    onBtnSearchSearch();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearchClear(e){
    var comBtnSearch = e.control;
    
    util.DataMap.reset(app, "dmSearch");
    util.DataSet.clear(app, "dsRsfrInstMngList");
    
    util.Control.redraw(app, "grpSearch");  
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var grdList = e.control;
    
    
    var iCellIdx = e.cellIndex;
    
//    if(iCellIdx == 1){
        
    var detailUrl = "app/itgcms/sysmgmt/02_institute/RsfrInstDetail";
    var detailTitle = "자원제공기관 상세 정보 설정";
    
    var sInstNo = grdList.getRow(grdList.getSelectedRowIndex()).getValue("INST_NO");
    var voInitValue = { "TYPE"    : "READ" 
                      , "INST_NO" : sInstNo  
                      };
    
    util.Dialog.open(app, detailUrl, detailTitle, 940, 760, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            
        }
        
        /* 목록조회*/
//        util.Submit.send(app, "subList", function(){});
        
    }, voInitValue);    
//    }
}

/*
 * "신규" 버튼(btnInster)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnInsterClick(e){
    var btnInster = e.control;
    
      
      
      
      /* 테스트*/
//        var sInstNo     =  1000001215;
//        
//        var detailUrl = "app/itgcms/sysmgmt/02_institute/RsfrInstDetail";
//        var detailTitle = "자원제공기관 상세 정보 설정";
//        
//        var voInitValue = { "TYPE"    : "CREATE" 
//                          , "INST_NO" : sInstNo     
//                          };
//        
//        util.Dialog.open(app, detailUrl, detailTitle, 940, 760, function(e) {
//            
//            var dialog = e.control;
//            var voReturnVal = dialog.returnValue;
//            
//            if (!ValueUtil.isNull(voReturnVal)) {
//                
//            }
//        }, voInitValue);             
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    
    onBtnSearchSearch();
}

/*
 * "자원제공기관등록" 버튼(btnInsert2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnInsert2Click(e){
    var btnInsert2 = e.control;
    
    util.Submit.send(app, "subMaxInstCd", function(pbSuccess) {
        if (pbSuccess) {
            
            var dmMaxInstCd = app.lookup("dmMaxInstCd");
            var sInstNo     = dmMaxInstCd.getValue("MAX_INST_CD");
            
            var detailUrl = "app/itgcms/sysmgmt/02_institute/RsfrInstDetail";
            var detailTitle = "자원제공기관 상세 정보 설정";
            
            var voInitValue = { "TYPE"    : "CREATE" 
                              , "INST_NO" : sInstNo     
                              };
            
            util.Dialog.open(app, detailUrl, detailTitle, 940, 760, function(e) {
                
                var dialog = e.control;
                var voReturnVal = dialog.returnValue;
                
                if (!ValueUtil.isNull(voReturnVal)) {
                }
                
                onBtnSearchSearch();
                                
                /* 목록조회*/
        //        util.Submit.send(app, "subList", function(){});
                
            }, voInitValue);             
        }
    });
}

/*
 * 체크 박스에서 value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCbx1ValueChange(e){
    var cbx1 = e.control;
    var cbx = app.lookup("cbx1");
    var dmSearch = app.lookup("dmSearch");
    if (cbx.value) {
        dmSearch.setValue("OGDP_INST_YN", "Y");
    } else {
        dmSearch.setValue("OGDP_INST_YN", "N");
        
    }
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange2(e){
    var comPageIndex1 = e.control;
    doList();
}
