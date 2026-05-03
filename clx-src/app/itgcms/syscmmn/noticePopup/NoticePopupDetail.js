/************************************************
 * @파일명 : NoticePopupDetail.js
 * @프로그램명 :  
 * @작성자 : rg2000
 * @작성일자: 2022. 9. 5. 오후 10:59:18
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

    var voInitValue = app.getHostProperty("initValue");
    
    if (voInitValue) {
        
        var dmData = app.lookup("dmData");
        dmData.build(voInitValue["rowData"]);
        
        var startTime = dmData.getValue("PSTG_PRD_BGNG_DT");
        var endTime = dmData.getValue("PSTG_PRD_END_DT");
        
        var cmb1 = app.lookup("cmb1");
        var cmb2 = app.lookup("cmb2");
        
        if (startTime != null && startTime != "") {
        	cmb1.value = startTime.substr(8, 2);
	        cmb2.value = startTime.substr(10, 2);
        } else {
	        cmb1.value = "00";
	        cmb2.value = "00";
        }
        
        var cmb3 = app.lookup("cmb3");
        var cmb4 = app.lookup("cmb4");
        
        if (endTime != null && endTime != "") {
        	cmb3.value = endTime.substr(8, 2);
	        cmb4.value = endTime.substr(10, 2);
        } else {
		    cmb3.value = "23";
	        cmb4.value = "55";
        }
        
        var rdb1 = app.lookup("rdb1");  // 오늘 그만 보기
        if (dmData.getValue("THTDAY_UNFOLL_INDCT_YN") == null || dmData.getValue("THTDAY_UNFOLL_INDCT_YN") == "") {
        	rdb1.value = "Y";
        } else {
        	rdb1.value = dmData.getValue("THTDAY_UNFOLL_INDCT_YN");
        }
        
        if (dmData.getValue("POPUP_WDTH_SIZEA_SZ") == null || dmData.getValue("POPUP_WDTH_SIZEA_SZ") == "") {
        	dmData.setValue("POPUP_WDTH_SIZEA_SZ", 500);
        }
        if (dmData.getValue("POPUP_VRTICL_SIZEA_SZ") == null || dmData.getValue("POPUP_VRTICL_SIZEA_SZ") == "") {
        	dmData.setValue("POPUP_VRTICL_SIZEA_SZ", 500);
        }

        
        if (dmData.getValue("POPUP_DTL_CN") != null && dmData.getValue("POPUP_DTL_CN") != "") {
        	var vcHtmlEdit = app.lookup("cmnHtmlEditorRcmmCn");
    		vcHtmlEdit.setValue(dmData.getValue("POPUP_DTL_CN"));
    	}

		var cmb2 = app.lookup("cmb2");
		var cmb1 = app.lookup("cmb1");
		var dti1 = app.lookup("dti1");
		if (dti1.value != null && dti1.value != "") {
			dmData.setValue("PSTG_PRD_BGNG_DT", dti1.value + cmb1.value + cmb2.value);
		}
		    	
    	var cmb4 = app.lookup("cmb4");
		var cmb3 = app.lookup("cmb3");
		var dti2 = app.lookup("dti2");
		if (dti2.value != null && dti2.value != "") {
			dmData.setValue("PSTG_PRD_END_DT", dti2.value + cmb3.value + cmb4.value);
		}
		
		var grp7 = app.lookup("grp7");
		if (dmData.getValue("SRTNG_CRTR_VALUE") == "ARBITRARY") {
		    grp7.visible = true;
		} else if (dmData.getValue("SRTNG_CRTR_VALUE") == "CENTER") {
		    grp7.visible = false;
		} else {
		    dmData.setValue("SRTNG_CRTR_VALUE", "CENTER");
		    grp7.visible = false;
		}
		
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */        
        util.Control.redraw(app, ["grpData"]);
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
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
	var btnSave = e.control;
    
    var dmData = app.lookup("dmData");
    var start = dmData.getValue("PSTG_PRD_BGNG_DT");
    var end = dmData.getValue("PSTG_PRD_END_DT");
    //console.log("start", start);
    //console.log("end", end);
    
    if (start > end) {
        util.Msg.alert(app, "게시 시작일은 종료일보다 클 수 없습니다.");
        return;
    }
    
	var dmData = app.lookup("dmData");
	
	if (ValueUtil.isNull(dmData.getValue("SRTNG_CRTR_VALUE"))) {
	    util.Msg.alert(app, "팝업 위치를 선택해주시기 바랍니다.");
	    return;
	}
	
	if (dmData.getValue("SRTNG_CRTR_VALUE") == "ARBITRARY") {
	    if (ValueUtil.isNull(dmData.getValue("UPDRC_LC_VALUE"))) {
            util.Msg.alert(app, "팝업 위치의 TOP 값을 입력해주시기 바랍니다.");
            return;
        }
	    if (ValueUtil.isNull(dmData.getValue("LESI_LC_VALUE"))) {
	        util.Msg.alert(app, "팝업 위치의 LEFT 값을 입력해주시기 바랍니다.");
	        return;
	    }
	}
	
	if (ValueUtil.isNull(dmData.getValue("OPEN_LC_VALUE"))) {
        util.Msg.alert(app, "개시 시점을 선택해주시기 바랍니다.");
        return;
    }
    
	var vcHtmlEdit = app.lookup("cmnHtmlEditorRcmmCn");
	var vsContent = vcHtmlEdit.getValue();
	dmData.setValue("POPUP_DTL_CN", vsContent);
	
	util.Submit.send(app, "subSave", function(pbSuccess) {
		if (pbSuccess) {
			util.Msg.alert(app, "저장되었습니다.");
		}
	});
}

/*
 * "미리보기" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
	var btn1 = e.control;
	
	var vcHtmlEdit = app.lookup("cmnHtmlEditorRcmmCn");
    var vsContent = vcHtmlEdit.getValue();
    
    var dmData = app.lookup("dmData");
    
    dmData.setValue("POPUP_DTL_CN", vsContent);
    
    var initValue = {
        rowData : dmData.getDatas(),
        noCookie : 1
    }
    
    if (dmData.getValue("POPUP_NM") == null || dmData.getValue("POPUP_NM") == "") {
    	util.Msg.alert(app, "팝업명을 입력해주시기 바랍니다.");
    	return;
    }
    
    if (dmData.getValue("POPUP_WDTH_SIZEA_SZ") == null || dmData.getValue("POPUP_WDTH_SIZEA_SZ") == "") {
    	util.Msg.alert(app, "가로 크기를 설정해주시기 바랍니다.");
    	return;
    }
    
    if (dmData.getValue("POPUP_VRTICL_SIZEA_SZ") == null || dmData.getValue("POPUP_VRTICL_SIZEA_SZ") == "") {
    	util.Msg.alert(app, "세로 크기를 설정해주시기 바랍니다.");
    	return;
    }
    
    if (ValueUtil.isNull(dmData.getValue("SRTNG_CRTR_VALUE"))) {
        util.Msg.alert(app, "팝업 위치를 선택해주시기 바랍니다.");
        return;
    }
    
    if (dmData.getValue("SRTNG_CRTR_VALUE") == "ARBITRARY") {
        if (ValueUtil.isNull(dmData.getValue("UPDRC_LC_VALUE"))) {
            util.Msg.alert(app, "팝업 위치의 TOP 값을 입력해주시기 바랍니다.");
            return;
        }
        if (ValueUtil.isNull(dmData.getValue("LESI_LC_VALUE"))) {
            util.Msg.alert(app, "팝업 위치의 LEFT 값을 입력해주시기 바랍니다.");
            return;
        }
    }
    
    if (ValueUtil.isNull(dmData.getValue("OPEN_LC_VALUE"))) {
        util.Msg.alert(app, "개시 시점을 선택해주시기 바랍니다.");
        return;
    }
    
    var popupName = "공지사항"; //dmData.getValue("POPUP_NM");
    var width = dmData.getValue("POPUP_WDTH_SIZEA_SZ");
    var height = dmData.getValue("POPUP_VRTICL_SIZEA_SZ");
    
    var top = dmData.getValue("UPDRC_LC_VALUE");
    var left = dmData.getValue("LESI_LC_VALUE");
    var pos = dmData.getValue("SRTNG_CRTR_VALUE");
    
    var prop = null;
    
    if (pos == "ARBITRARY") {
        if (top && left) {
            prop = {left : Number(left), top : Number(top)};
        }
    }
    
    //console.log("prop", prop);
    
    // 로그인 이전
    if (dmData.getValue("OPEN_LC_VALUE") == "OUTER") {
     
        util.Dialog.open(app, "app/itgcms/syscmmn/noticePopup/NoticePopupViewOuter", popupName, width, height, function(/*cpr.events.CUIEvent*/ e){
            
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
            if (!ValueUtil.isNull(returnValue)) {
                
            }
            
        }, initValue, prop);
        
        /*        
        var htmlStr = "<div id='layerPopup' style='padding:20px; border:4px solid #ddd; position:absolute; left:100px; top:100px; background:#fff;'>";
        var htmlStr = "<div id='layerPopup' style='border:4px solid #ddd; position:relative; left:-10px; top:-10px; background:#fff; z-index:9999999;'>";
        htmlStr += vsContent;
        htmlStr += "<button type='button' onclick=\"$('#layerPopup').hide();\">닫기</button>";
        htmlStr += "</div>";
        
        //htmlStr += "<script>$('#layerPopup').show();</script>";
        
        //htmlStr += "<script>alert('1');</script>";
        
        var hspt1 = app.lookup("hspt1");
        hspt1.value = htmlStr;
        
        console.log(hspt1.value);
        
        setTimeout(function() {
            console.log($('#layerPopup').attr('id'));
            console.log($('#layerPopup').attr('style'));
            //$('#layerPopup').show();
        }, 3000);
        */
        
        
    // 로그인 이후
    } else if (dmData.getValue("OPEN_LC_VALUE") == "INNER") {
     
        util.Dialog.open(app, "app/itgcms/syscmmn/noticePopup/NoticePopupView", popupName, width, height, function(/*cpr.events.CUIEvent*/ e){
            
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
            if (!ValueUtil.isNull(returnValue)) {
                
            }
            
        }, initValue, prop);   
    }
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti1ValueChange(e){
	var dti1 = e.control;
	var cmb1 = app.lookup("cmb1");
	var cmb2 = app.lookup("cmb2");
	var dmData = app.lookup("dmData");
	dmData.setValue("PSTG_PRD_BGNG_DT", dti1.value + cmb1.value + cmb2.value);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e){
	var cmb1 = e.control;
	var dti1 = app.lookup("dti1");
	var cmb2 = app.lookup("cmb2");
	var dmData = app.lookup("dmData");
	if (dti1.value != null && dti1.value != "") {
		dmData.setValue("PSTG_PRD_BGNG_DT", dti1.value + cmb1.value + cmb2.value);
	}
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e){
	var cmb2 = e.control;
	var cmb1 = app.lookup("cmb1");
	var dti1 = app.lookup("dti1");
	var dmData = app.lookup("dmData");
	if (dti1.value != null && dti1.value != "") {
		dmData.setValue("PSTG_PRD_BGNG_DT", dti1.value + cmb1.value + cmb2.value);
	}
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti2ValueChange(e){
	var dti2 = e.control;
	var cmb3 = app.lookup("cmb3");
	var cmb4 = app.lookup("cmb4");
	var dmData = app.lookup("dmData");
	dmData.setValue("PSTG_PRD_END_DT", dti2.value + cmb3.value + cmb4.value);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(e){
	var cmb3 = e.control;
	var dti2 = app.lookup("dti2");
	var cmb4 = app.lookup("cmb4");
	var dmData = app.lookup("dmData");
	if (dti2.value != null && dti2.value != "") {
		dmData.setValue("PSTG_PRD_END_DT", dti2.value + cmb3.value + cmb4.value);
	}
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange(e){
	var cmb4 = e.control;
	var cmb3 = app.lookup("cmb3");
	var dti2 = app.lookup("dti2");
	var dmData = app.lookup("dmData");
	if (dti2.value != null && dti2.value != "") {
		dmData.setValue("PSTG_PRD_END_DT", dti2.value + cmb3.value + cmb4.value);
	}
}

/*
 * "삭제" 버튼(btnSave2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSave2Click(e){
    var btnSave2 = e.control;
    
    util.Submit.send(app, "subDelete", function(pbSuccess){
    	if(pbSuccess){
    		util.Msg.alert(app, "삭제되었습니다.", null, function(){
				 app.close();
			 });
    	}
    });
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb3SelectionChange(e){
    var rdb3 = e.control;
    var grp7 = app.lookup("grp7");
    
    if (rdb3.value == "CENTER") {
        grp7.visible = false;
    } else if (rdb3.value == "ARBITRARY") {
        grp7.visible = true;
    }
}
