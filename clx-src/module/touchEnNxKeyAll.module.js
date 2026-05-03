/************************************************
 * touchEnNxKeyAll.module.js
 * Created at 2023. 3. 21. 오전 9:59:34.
 *
 * @author wodml12
 ************************************************/

cpr.events.EventBus.INSTANCE.addFilter("init", function(/* cpr.events.CEvent */ e){
    var voApp = e.control;    
    if(voApp && voApp instanceof cpr.core.AppInstance && !voApp.disposed){
        _touchEnNxAllInit(voApp, voApp.getContainer());
    }
});

cpr.events.EventBus.INSTANCE.addFilter("load", function(/* cpr.events.CEvent */ e){
    var voApp = e.control;
    if(voApp && voApp instanceof cpr.core.AppInstance && !voApp.disposed){
    	_touchEnNxRescan(voApp);
    }
});

/**
 * 응용에서 동적(스크립트)으로 인풋박스를 추가 하였을 경우 키보드 보안이 적용 되도록 다시 초기화 및 touchEn_nxKey Rescan 진행 <br/>
 * <b>* 2번째 파라미터에 그룹ID를 전달 할 경우 해당 그룹 하위 자식만 Rescan 진행</b>
 * @param {cpr.core.AppInstance} poApp 앱 인스턴스
 * @param {#container} psGroupId? (Optional) 키보드 보안이 적용될 인풋박스 상위 그룹ID
 */
globals.touchEnNxAllInit = function(poApp, psGroupId){
	var vcGroup = poApp.lookup(psGroupId);
	//vcGroup가 존재 하지 않거나 Container가 아닌 경우 앱의 body Container를 전달.
	if(!vcGroup || !(vcGroup instanceof cpr.controls.Container)){
		vcGroup = poApp.getContainer();
	}
	
	_touchEnNxAllInit(poApp, vcGroup);
	_touchEnNxRescan(poApp);
}

/**
 * 키보드 보안(touchEn_nxKey)이 적용될 App의 init 이벤트 시점에 모든 인풋박스 컨트롤들을 초기화 <br/>
 * * <b>인풋박스 사용자 속성에  dataSecurity 속성의 값이 "off"</b>로 설정된 인풋박스 컨트롤들은 제외
 * @param {cpr.core.AppInstance} poApp 앱 인스턴스
 * @param {cpr.controls.Container} pcGroup 키보드 보안이 적용될 인풋박스 상위 그룹 <br/> (body 또는 사용자가 전달 한 그룹)
 */
function _touchEnNxAllInit(poApp, pcGroup){
    	
    var voApp = poApp;
	var vcGroup = pcGroup;
	var vaChildCtrls = vcGroup.getAllRecursiveChildren();
	for(var i = 0; i < vaChildCtrls.length; i++){
		if(vaChildCtrls[i].type == "inputbox"){
			//키보드보안 적용 대상인 인풋박스 컨트롤에 setSecurityProp()을 통하여 touchEn_nxKey라이브러리에서 사용 할 data-security 속성에 값을 설정
			/** @type cpr.controls.InputBox */
			var vcInputBox = vaChildCtrls[i];
			var vsDataSecurity = vcInputBox.userAttr("dataSecurity");
			
			if(vsDataSecurity != "off"){
				//사용자속성에서 dataSecurity 속성의 값이 off가 아닌(""(빈값) 또는 "on") 인풋박스들은 모두 키보드 보안 적용
				vsDataSecurity = "on";
			}else{
				//사용자속성에서 dataSecurity 속성의 값이 off인 경우 키보드 보안 적용 X
				vsDataSecurity = "off";
			}
			
			vcInputBox.setSecurityProp({
				attr: {
					"data-security" : vsDataSecurity
				}
			});
		}
	}
}

/**
 * 키보드 보안이 적용될 App의 load 시점에 키보드 보안 툴에 입력 컨트롤들을 적용합니다. <br/>
 * * 현재(23.03.22) 기준으로 touchEn_nxKey에서 키보드 보안 적용 대상이 아닌 input tag는 data-security 속성 값이 off로 설정 되어 있어야 함 <br/>
 * * 라온시큐어측으로 개선 요청은 하였으나 검토 중으로 추후 개선이 될 경우 data-security를 off로 적용 하는 부분은 걷어 내고 TK_Rescan()만 호출 하여도 될 것으로 보여짐
 * @param {cpr.core.AppInstance} poApp 앱 인스턴스
 */
function _touchEnNxRescan(poApp){
        
	var voApp = poApp;
	
    cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function(){
    	//해당 앱이 파기 되었을 경우 리턴
        if(voApp.disposed){ return; }
        
		var vcBodyGroup = voApp.getContainer();
		var voGroupElement = document.getElementById("uuid-" + vcBodyGroup.uuid);
        if(!voGroupElement){ return; }
        
		/*
		 * 탭폴더의 선택 되지 않은 탭아이템 내부 컨트롤은 DOM에 렌더링 하지 않아 input tag가 생성 되어 있지 않음
		 * 따라서, 탭아이템의 선택이 변경 된 후 컨텐츠영역 렌더링 이후 input tag에 id를 부여 해야 함. 
		 */
		/** @type Array */
		var vaTabElements = voGroupElement.querySelectorAll("div.cl-control.cl-tabfolder");//현재 앱의 bodyGroup 하위에 존재 하는 모든 탭폴더를 반환
		var vnTabElementsLength = vaTabElements.length;
		for(var i = 0; i < vnTabElementsLength; i++){
			var voTabElement = vaTabElements[i];
        	/** @type cpr.controls.TabFolder */
        	var vcTabfolder = voApp.lookupByUUID(voTabElement.id.split("uuid-")[1]);
        	if(ValueUtil.isNull(vcTabfolder)){ continue; }
        	if(ValueUtil.isNull(vcTabfolder["_tabTouchEnNxInit"])){
				//탭폴더 탭 선택이 변경 되었을때 touchEnNxKey 적용을 위한 초기화
	            function _tabTouchEnNxInit(/* cpr.events.CSelectionEvent */ e){
	                /** @type cpr.controls.TabItem */
	                var voNewSelection = e.newSelection;
	                //탭폴더 컨텐트영역을 Rescan 하였는지 여부
	                var vsIsTouchEnNxInit = voNewSelection.userAttr("isTouchEnNxInit");
	                if(vsIsTouchEnNxInit != "Y" && voNewSelection.content instanceof cpr.controls.Container){
	                	//탭폴더 내부 컨텐트영역이 그룹인 경우
	                	var voTargetApp = voNewSelection.content.getAppInstance();
	                    _touchEnNxRescan(voTargetApp);
	                    voNewSelection.userAttr("isTouchEnNxInit", "Y");
	                }
	            }
	            vcTabfolder.addEventListener("selection-change", _tabTouchEnNxInit);
	            vcTabfolder["_tabTouchEnNxInit"] = _tabTouchEnNxInit;
        	}
		}
		
		/*
		 * 그리드에 배치 된 컨트롤은 편집모드에 진입 하지 않을 경우 DOM에 렌더링 하지 않아 input tag가 생성 되어 있지 않음
		 * 따라서, 편집모드 진입 하여 그리드 내부 컨트롤 렌더링 이후 input tag에 id를 부여 해야 함.
		 */
        var vaGridElements = voGroupElement.querySelectorAll("div.cl-control.cl-grid");
        var vnGridElementsLength = vaGridElements.length;
        for(var i = 0; i < vnGridElementsLength; i++){
        	var voGridElement = vaGridElements[i];
        	/** @type cpr.controls.Grid */
        	var vcGrid = voApp.lookupByUUID(voGridElement.id.split("uuid-")[1]);
        	if(ValueUtil.isNull(vcGrid)){ continue; }
        	if(ValueUtil.isNull(vcGrid["_gridTouchEnNxInit"])){
				//그리드 내부 인풋박스가 렌더링 되었을때 touchEnNxKey 적용을 위한 초기화
	            function _gridTouchEnNxInit(e){
	                /** @type cpr.controls.Grid */
        	        var vcTargetGrid = e.control;
                    _touchEnNxRescan(vcTargetGrid.getAppInstance());
	            }
        	    vcGrid.addEventListener("before-editrow-change", _gridTouchEnNxInit);
        	    //스크립트로 행을 추가 후 편집모드로 진입 하였을 경우에도 적용
        	    vcGrid.addEventListener("insert", _gridTouchEnNxInit);
	            vcGrid["_gridTouchEnNxInit"] = _gridTouchEnNxInit;
        	}
        }
		
        /*
         * TK_Rescan시 input tag에 "data-security" 속성의 값이 "on" 또는 "off" 설정 되어 있지 않으면 touchEnNxKey 라이브러리쪽에서 스크립트 에러가 발생 함
         * 키보드 보안 적용 대상(하위 input tag에 id가 존재 하는 경우 키보드 보안 적용 대상으로 판단)이 되는 인풋박스는 touchEnNxKey 라이브러리에서 자동으로 data-security 속성 값을 "on"으로 부여 함
         * 하위에 input tag를 가지고 있으나 키보드 보안 적용 대상이 아닌 컨트롤(넘버에디터, 마스크에디터, 콤보박스 등)은 data-security 속성 값을 "off"로 적용 필요 
         */
        var vaInputTagElements = document.querySelectorAll("div.cl-control input");
        var vaInputTagElementsLength = vaInputTagElements.length;
        for(var i = 0; i < vaInputTagElementsLength; i++){
            /** @type Element */
            var voInputTagElement = vaInputTagElements[i];
            //data-security 속성이 비어 있는 경우 인풋박스의 setSecurityProp()이 호출되지 않음
			//따라서 인풋박스가 아닌 다른 입력컨트롤(넘버에디터,마스크에디터 등)으로 판단하여 off로 설정.
            if(ValueUtil.isNull(voInputTagElement.getAttribute("data-security"))){
	        	voInputTagElement.setAttribute("data-security", "off");
	        }
        }
        
	});
}
