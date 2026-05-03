/************************************************
 * comBtnSearch.js
 * Created at 2021. 11. 17. 오전 11:16:25.
 *
 * @author 
 ************************************************/

var util = createCommonUtil();
/**@type cpr.data.DataMap*/
var moDmPaging = null;

/**
 * UDC 컨트롤이 그리드의 뷰 모드에서 표시할 텍스트를 반환합니다.
 */
exports.getText = function(){
	// TODO: 그리드의 뷰 모드에서 표시할 텍스트를 반환하는 하는 코드를 작성해야 합니다.
	return "";
};



/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){

    var hostAppIns = app.getHostAppInstance();
    
    if(!hostAppIns) return;
    
    var dataCtrls = hostAppIns.getAllDataControls();
    
    dataCtrls.forEach(function(each){
    	
    	if(each.id == "dmPageInfo" || each.id == "dmPage"){
    	   moDmPaging = each;
    	}
    });    
}



/*
 * Body에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange(/* cpr.events.CPropertyChangeEvent */ e){
	if(e.property == "btnSearchVisible"){
		if(e.newValue === false){
			util.Control.setVisible(app, false, "btnSearch");
		}
	} else if(e.property == "btnResetVisible"){
	    if(e.newValue === false){
            util.Control.setVisible(app, false, "btnReset");
        }
	}
}


/*
 * "조회" 버튼(btnSearch)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSearchClick(/* cpr.events.CMouseEvent */ e){
    
    // 페이지 번호 초기화
    if(moDmPaging){
        moDmPaging.setValue("pageNo", 1);
    }
    
	/** 
	 * @type cpr.controls.Button
	 */
	var result = app.dispatchEvent(new cpr.events.CUIEvent("search"));	
	
	/* 조회 이벤트가 발생된 후 해당 조회 정보를 앱 속성에 저장합니다.*/
	/**@type cpr.data.DataMap*/
	var voSearchMap = app.getAppProperty("searchInfo");
	
	if(voSearchMap){
	    var voSearchDatas = voSearchMap.getDatas();
        app.getHostAppInstance().setAppProperty("_searchInfo", {
            "searchMap" : voSearchMap,
            "searchData" : JSON.stringify(voSearchDatas)
        });
	}
	
	return result;
}

/*
 * 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(e){
    var btnReset = e.control;
    
    // 페이지 번호 초기화
//    if(moDmPaging){
//        moDmPaging.setValue("pageNo", 1);
//    }
    
    app.dispatchEvent(new cpr.events.CUIEvent("clear"));
    
}
