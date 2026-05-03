/************************************************
 * @파일명 : NoticePopupPreview.js
 * @프로그램명 :  
 * @작성자 : rg2000
 * @작성일자: 2022. 9. 6. 오후 12:34:24
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var popupNo = 0;

var noCookie = 0;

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

    var voInitValue = app.getHostProperty("initValue");
    
    if (voInitValue) {
        
        var dmData = app.lookup("dmData");
        dmData.build(voInitValue["rowData"]);
		
		noCookie = voInitValue["noCookie"];
		
		popupNo = dmData.getValue("POPUP_NO");
		        
        var grp3 = app.lookup("grp3");
        if (dmData.getValue("THTDAY_UNFOLL_INDCT_YN") != null && dmData.getValue("THTDAY_UNFOLL_INDCT_YN") == "Y") {
        	grp3.visible = true;
        } else {
        	grp3.visible = false;
        }
        
        var content = "제목 : " + dmData.getValue("POPUP_NM") 
            + "<br/>내용 : <br/>" + dmData.getValue("POPUP_DTL_CN");
        
        dmData.setValue("POPUP_DTL_CN", content);
                
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */
        util.Control.redraw(app, ["grpData", "grpFltBtns"]);
        
        var cbx1 = app.lookup("cbx1");
        cbx1.checked = false;
        cbx1.focus();
        
    }
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
	var btn8 = e.control;
	app.close();
}

/*
 * 체크 박스에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onCbx1Click2(e){
	var cbx1 = e.control;

	if (noCookie == null || noCookie != 1) {	
		setCookie("noPopup_" + popupNo, "1");
	}
	
	app.close();
	
}

function setCookie(psName, psValue) {
    
    var voToday = new Date();
    
    voToday.setDate(voToday.getDate());
    voToday.setHours(23, 59, 59);
    
    //console.log("voToday", voToday);
    
    document.cookie = psName + "=" + escape(psValue) + ";path=/;expires=" + voToday.toGMTString() + ";";
}
